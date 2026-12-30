import {isActionEnabled} from '@sanity/schema/_internal'
import {type InitialValueResolverContext, isDocumentSchemaType} from '@sanity/types'
import {uuid} from '@sanity/uuid'
import {defer} from 'rxjs'

import {getDefaultVariant} from '../../perspective/getDefaultVariant'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../studioClient'
import {RESOLVE_INITIAL_VALUE_TIMEOUT_MS, resolveInitialValue} from '../../templates/resolve'
import {getDraftId, isPublishedId} from '../../util/draftUtils'
import {getErrorMessage} from '../../util/getErrorMessage'
import {isRecord} from '../../util/isRecord'
import {CapabilityError} from '../errors'
import {type CreateDocumentOptions, type WebMcpRuntime} from '../types'
import {collectChanges} from './collectChanges'
import {withDocumentPair} from './documentPair'
import {fetchDocumentFacts, isValidDocumentId, listVersions} from './documentTarget'
import {assertPermission} from './guards'
import {withArrayKeys} from './patchSteps'
import {assertFormAllows, assertNoSystemField} from './planEdit'
import {ConflictError, save, sendNewDocument} from './saveChanges'
import {failWith, waitFor} from './waitFor'

type Workspace = ReturnType<WebMcpRuntime['getStudioState']>['workspace']

const assertDraftsAreSelected = ({perspective}: ReturnType<WebMcpRuntime['getStudioState']>) => {
  const variant = getDefaultVariant(perspective.selectedVariantNames)
  const selected = variant ? `variant "${variant}"` : `"${perspective.bundle}"`
  if (!variant && perspective.bundle === 'drafts') return
  throw new CapabilityError(
    'TARGET_NOT_EDITABLE',
    `The user has ${selected} selected, and only drafts can be created. Ask them to select "Drafts".`,
  )
}

const getOfferedTemplate = (workspace: Workspace, templateId: string) => {
  const offered = workspace.document.resolveNewDocumentOptions({type: 'global'})
  const item = offered.find((candidate) => candidate.templateId === templateId)
  const template = workspace.templates.find(({id}) => id === templateId)
  if (item && template) return {item, template}
  throw new CapabilityError(
    'INVALID_INPUT',
    `The Studio does not offer the template "${templateId}". Use one of: ${offered
      .map((candidate) => `"${candidate.templateId}"`)
      .join(', ')}.`,
  )
}

const getInitialValue = async (
  workspace: Workspace,
  {item, template}: ReturnType<typeof getOfferedTemplate>,
  templateParameters: CreateDocumentOptions['templateParameters'],
): Promise<Record<string, unknown>> => {
  const context: InitialValueResolverContext = {
    projectId: workspace.projectId,
    dataset: workspace.dataset,
    getClient: workspace.getClient,
    schema: workspace.schema,
    currentUser: workspace.currentUser,
  }
  const parameters = {...templateParameters, ...item.parameters}
  try {
    return await waitFor(
      defer(() => resolveInitialValue(workspace.schema, template, parameters, context)),
      {
        signal: new AbortController().signal,
        timeoutMs: RESOLVE_INITIAL_VALUE_TIMEOUT_MS,
        onTimeout: failWith(() => new Error('It took too long.')),
      },
    )
  } catch (error) {
    throw new CapabilityError(
      'INVALID_INPUT',
      `The initial value of template "${item.templateId}" could not be worked out, and nothing was created. ${getErrorMessage(error)}`,
    )
  }
}

/**
 * Creates a draft as the Studio's "New document" menu would, and returns its published id and type.
 *
 * @internal
 */
export const createNewDocument = async (
  runtime: Pick<WebMcpRuntime, 'getStudioState' | 'documentStore' | 'grantsStore'>,
  {documentId, templateId, templateParameters, value = {}}: CreateDocumentOptions,
): Promise<{documentId: string; documentType: string}> => {
  const studioState = runtime.getStudioState()
  const {workspace} = studioState
  assertDraftsAreSelected(studioState)

  const offered = getOfferedTemplate(workspace, templateId)
  const schemaType = workspace.schema.get(offered.template.schemaType)
  if (!isDocumentSchemaType(schemaType) || !isActionEnabled(schemaType, 'create')) {
    throw new CapabilityError(
      'TARGET_NOT_EDITABLE',
      `The schema does not allow creating documents of type "${offered.template.schemaType}".`,
    )
  }
  if (schemaType.liveEdit) {
    throw new CapabilityError(
      'CONFIRMATION_REQUIRED',
      `Documents of type "${schemaType.name}" are public as soon as they are created, so a person has to create them.`,
    )
  }

  const publishedId = documentId ?? offered.item.initialDocumentId ?? uuid()
  if (!isValidDocumentId(publishedId) || !isPublishedId(publishedId)) {
    throw new CapabilityError(
      'INVALID_INPUT',
      `"${publishedId}" cannot be the id of a new document. Use a published id, without "drafts." or "versions.".`,
    )
  }
  if (!isRecord(value)) throw new CapabilityError('INVALID_INPUT', '"value" must be an object.')
  assertNoSystemField(Object.keys(value))

  const draftId = getDraftId(publishedId)
  const initialValue = {
    ...(await getInitialValue(workspace, offered, templateParameters)),
    _id: draftId,
    _type: schemaType.name,
    _rev: '',
    _createdAt: '',
    _updatedAt: '',
  }
  const document = {...initialValue, ...withArrayKeys(value)}
  assertFormAllows(
    collectChanges({
      before: initialValue,
      after: document,
      schemaType,
      currentUser: workspace.currentUser,
      isNewDocument: true,
    }),
  )
  const {_rev, _createdAt, _updatedAt, ...attributes} = document
  await assertPermission(runtime.grantsStore, 'create', document)

  const client = workspace.getClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const target = {publishedId, version: 'drafts', isExplicit: true}
  const facts = await fetchDocumentFacts(client, target)
  const alreadyExists = (versions: string) =>
    new CapabilityError(
      'ALREADY_EXISTS',
      `There is already a document "${publishedId}"${versions}. Edit it, or choose another id.`,
    )
  if (facts.versions.length > 0) throw alreadyExists(`, in ${listVersions(facts)}`)

  try {
    await withDocumentPair(runtime.documentStore, target, schemaType.name, (pair) =>
      save({
        pair,
        send: (transactionId) => sendNewDocument(client, {publishedId, attributes}, transactionId),
      }),
    )
  } catch (error) {
    throw error instanceof ConflictError ? alreadyExists('') : error
  }
  return {documentId: publishedId, documentType: schemaType.name}
}
