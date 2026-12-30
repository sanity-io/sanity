import {isDocumentSchemaType} from '@sanity/types'
import {defer, distinctUntilChanged, map} from 'rxjs'

import {getDefaultVariant} from '../../perspective/getDefaultVariant'
import {type EditStateFor} from '../../store/document/document-pair/editState'
import {operationsApiClient} from '../../store/document/document-pair/utils/operationsApiClient'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../studioClient'
import {getDraftId, getIdPair, isSystemBundle} from '../../util/draftUtils'
import {getErrorMessage} from '../../util/getErrorMessage'
import {CapabilityError, createNotImplementedError} from '../errors'
import {
  type CapabilityDocument,
  type CapabilityTargetDocument,
  type DocumentService,
  type ResolveDocumentOptions,
  type WebMcpRuntime,
} from '../types'
import {createNewDocument} from './createNewDocument'
import {createSnapshot} from './createSnapshot'
import {type DocumentPair, withDocumentPair} from './documentPair'
import {
  type DocumentFacts,
  fetchDocumentFacts,
  getPairVersion,
  listVersions,
  type ParsedTarget,
  parseTarget,
} from './documentTarget'
import {assertCanvasAllowsEdit, assertPermission, assertVersionIsEditable} from './guards'
import {planEdit} from './planEdit'
import {ConflictError, save, sendNewDraft, sendPatches} from './saveChanges'

const MAX_ATTEMPTS = 3
const CATCH_UP_TIMEOUT_MS = 2_000

const createStaleRevisionError = () =>
  new CapabilityError(
    'STALE_REVISION',
    'The document has changed since it was read or approved. Read it again, then decide again.',
  )

const getSchemaType = (
  {schema}: ReturnType<WebMcpRuntime['getStudioState']>['workspace'],
  documentType: string,
) => {
  const schemaType = schema.get(documentType)
  if (isDocumentSchemaType(schemaType)) return schemaType
  throw new CapabilityError('INVALID_INPUT', `The schema has no document type "${documentType}".`)
}

const assertTargetExists = (
  {publishedId, version}: ParsedTarget,
  documentType: string,
  facts: DocumentFacts,
  state: EditStateFor,
) => {
  const actualType = facts.versions.find(({_type}) => _type !== documentType)?._type
  if (actualType) {
    throw new CapabilityError(
      'INVALID_INPUT',
      `"${publishedId}" is of type "${actualType}", not "${documentType}".`,
    )
  }
  if (isSystemBundle(version) || state.version || facts.release) return
  throw new CapabilityError(
    'NOT_FOUND',
    `There is no release "${version}", and the document has no version of that name. It has: ${listVersions(facts) || 'none'}.`,
  )
}

/**
 * Reads and writes documents through the same document pair as the form, whether or not they are
 * open, with the form's own rules.
 *
 * @internal
 */
export const createDocumentService = (
  runtime: Pick<WebMcpRuntime, 'getStudioState' | 'documentStore' | 'grantsStore'>,
): DocumentService => {
  const observe: DocumentService['observe'] = (target) =>
    defer(() => {
      const {publishedId, version} = parseTarget(target, runtime.getStudioState().perspective)
      return runtime.documentStore.pair
        .editState(publishedId, target.documentType, getPairVersion(version))
        .pipe(
          distinctUntilChanged(
            (previous, next) =>
              previous.ready === next.ready &&
              previous.draft === next.draft &&
              previous.published === next.published &&
              previous.version === next.version,
          ),
          map((state) => (state.ready ? createSnapshot(version, state) : null)),
        )
    })

  const resolve = async (
    target: Parameters<DocumentService['resolve']>[0],
    {access, approval, signal}: ResolveDocumentOptions,
  ): Promise<CapabilityTargetDocument> => {
    signal.throwIfAborted()
    const {workspace, perspective} = runtime.getStudioState()
    const parsed = parseTarget(target, perspective)
    const client = workspace.getClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
    const fetchFacts = () => fetchDocumentFacts(client, parsed, signal)

    const documentType = target.documentType ?? (await fetchFacts()).versions[0]?._type
    if (!documentType) {
      throw new CapabilityError('NOT_FOUND', `There is no document "${parsed.publishedId}".`)
    }
    const schemaType = getSchemaType(workspace, documentType)

    const selectedVariant = getDefaultVariant(perspective.selectedVariantNames)
    if (access === 'write' && selectedVariant && !parsed.isExplicit) {
      throw new CapabilityError(
        'TARGET_NOT_EDITABLE',
        `The user has variant "${selectedVariant}" selected, and variants can only be edited in the Studio. Pass "version" to change another version.`,
      )
    }

    /** Reads what the user has now, and refuses a version that nobody can edit. */
    const read = async (pair: DocumentPair) => {
      const state = await pair.readSynced({signal, isRequired: access === 'write'})
      const facts = await fetchFacts()
      assertTargetExists(parsed, documentType, facts, state)
      const snapshot = createSnapshot(parsed.version, state)
      if (access === 'write') {
        assertVersionIsEditable({snapshot, versionDocument: state.version, schemaType, facts})
      }
      return {facts, snapshot}
    }

    const withPair = <T>(run: (pair: DocumentPair) => Promise<T>) =>
      withDocumentPair(runtime.documentStore, parsed, documentType, run)

    let approvedRevision = approval?.revision
    const assertApproved = (revision: string | null) => {
      if (approval && revision !== approvedRevision) throw createStaleRevisionError()
    }

    const attemptEdit = async (
      pair: DocumentPair,
      ...[patches, {ignoreReadOnly} = {}]: Parameters<CapabilityDocument['edit']>
    ): Promise<{revision: string}> => {
      const {facts, snapshot} = await read(pair)
      const {current, version, draft} = snapshot
      if (!current) throw new CapabilityError('NOT_FOUND', `There is no document "${snapshot.id}".`)
      if (version === 'published' && !approval) {
        throw new CapabilityError(
          'CONFIRMATION_REQUIRED',
          'Every edit to this document is public at once, so a person has to approve it first.',
        )
      }

      const isNewDraft = version === 'drafts' && !draft
      const documentId = isNewDraft ? getDraftId(snapshot.id) : current._id
      const {currentUser} = workspace
      await assertPermission(runtime.grantsStore, 'update', {...current, _id: documentId})
      assertCanvasAllowsEdit(facts, documentId)
      const plan = planEdit({document: current, schemaType, currentUser, patches, ignoreReadOnly})
      assertApproved(current._rev)
      if (!plan.hasChanges) return {revision: current._rev}
      signal.throwIfAborted()

      const {steps} = plan
      const revision = current._rev
      const idPair = getIdPair(snapshot.id, {version: getPairVersion(version)})
      try {
        return await save({
          pair,
          send: (transactionId) =>
            isNewDraft
              ? sendNewDraft(
                  client,
                  {publishedId: snapshot.id, draftId: documentId, revision, steps},
                  transactionId,
                )
              : sendPatches(
                  operationsApiClient(client, idPair),
                  {documentId, revision, steps},
                  transactionId,
                ),
        })
      } catch (error) {
        if (error instanceof ConflictError) {
          await pair.waitForState((state) => createSnapshot(version, state).revision !== revision, {
            signal,
            timeoutMs: CATCH_UP_TIMEOUT_MS,
          })
        }
        throw error
      }
    }

    const editWithRetries = async (
      pair: DocumentPair,
      args: Parameters<CapabilityDocument['edit']>,
      attempt = 1,
    ): Promise<{revision: string}> => {
      try {
        return await attemptEdit(pair, ...args)
      } catch (error) {
        if (!(error instanceof ConflictError)) throw error
        // Nobody approved a revision, so the edit may be checked again on the new one
        if (approval || attempt === MAX_ATTEMPTS) throw createStaleRevisionError()
        return editWithRetries(pair, args, attempt + 1)
      }
    }

    // One at a time: an edit counts on the revision that the one before it left
    let queue: Promise<unknown> = Promise.resolve()

    const edit: CapabilityDocument['edit'] = async (...args) => {
      if (access === 'read') {
        throw new CapabilityError(
          'WRITE_NOT_ALLOWED',
          'This call may only read. A capability that writes needs the effect "modifies" or "consequential".',
        )
      }
      const result = queue.then(async () => {
        const saved = await withPair((pair) => editWithRetries(pair, args))
        approvedRevision = saved.revision
        return saved
      })
      queue = result.catch(() => undefined)
      return result
    }

    const publish: CapabilityTargetDocument['publish'] = async () => {
      if (access === 'read') {
        throw new CapabilityError('WRITE_NOT_ALLOWED', 'This call may only read.')
      }
      if (!approval) {
        throw new CapabilityError(
          'CONFIRMATION_REQUIRED',
          'Only the document of a "consequential" capability can be published, after a person approved it.',
        )
      }
      throw createNotImplementedError('Publishing a document')
    }

    const {snapshot} = await withPair(read)
    assertApproved(snapshot.revision)
    return {...snapshot, edit, publish}
  }

  return {
    observe,
    resolve,
    create: async (options) => {
      const target = await createNewDocument(runtime, options)
      const {signal} = new AbortController()
      try {
        return await resolve({...target, version: 'drafts'}, {access: 'write', signal})
      } catch (error) {
        throw new CapabilityError(
          'RUN_FAILED',
          `The draft "${target.documentId}" was created, but could not be read back. Do not create it again. ${getErrorMessage(error)}`,
          {status: 'unknown'},
        )
      }
    },
  }
}
