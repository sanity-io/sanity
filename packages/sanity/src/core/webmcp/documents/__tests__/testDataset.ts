import {
  type Action,
  ClientError,
  createClient,
  type Mutation as ClientMutation,
} from '@sanity/client'
import {Mutation} from '@sanity/mutator'
import {type SanityDocument} from '@sanity/types'
import {BehaviorSubject, map, of, Subject} from 'rxjs'
import {vi} from 'vitest'

import {mockUseRouterReturn} from '../../../../../test/mocks/useRouter.mock'
import {getMockWorkspace} from '../../../../../test/testUtils/getMockWorkspaceFromConfig'
import {type SingleWorkspace} from '../../../config/types'
import {perspectiveContextValueMock} from '../../../perspective/__mocks__/usePerspective.mock'
import {type PerspectiveContextValue} from '../../../perspective/types'
import {type EditStateFor} from '../../../store/document/document-pair/editState'
import {type OperationSuccess} from '../../../store/document/document-pair/operationEvents'
import {GUARDED} from '../../../store/document/document-pair/operations/helpers'
import {type DocumentStore} from '../../../store/document/document-store'
import {type GrantsStore} from '../../../store/grants/types'
import {getDraftId, getPublishedId, getVersionId} from '../../../util/draftUtils'
import {createDocumentService} from '../createDocumentService'
import {type DocumentFacts} from '../documentTarget'

const SYSTEM_FIELDS = {
  _createdAt: '2026-01-01T00:00:00Z',
  _updatedAt: '2026-01-01T00:00:00Z',
}

type TestDocument = Partial<SanityDocument> & {_id: string; _type: string}

export const createHttpError = (statusCode: number, message = 'Refused') =>
  new ClientError({
    statusCode,
    statusMessage: message,
    headers: {},
    url: 'https://test.api.sanity.io',
    method: 'POST',
    body: {statusCode, message},
  })

/**
 * A dataset in memory that keeps the promises of the real one that writes depend on: revision
 * locks, all-or-nothing transactions, and the transaction id as the new revision.
 */
export const createTestDataset = (seed: TestDocument[] = []) => {
  const withDefaults = (document: TestDocument): SanityDocument => ({
    ...SYSTEM_FIELDS,
    _rev: `${document._id}-1`,
    ...document,
  })
  const documents$ = new BehaviorSubject(
    new Map(seed.map((document) => [document._id, withDefaults(document)])),
  )
  const transactions: {transactionId: string; kind: 'mutate' | 'action'; body: unknown}[] = []
  const beforeWrite = vi.fn<() => void>()

  const put = (document: TestDocument) =>
    documents$.next(new Map(documents$.value).set(document._id, withDefaults(document)))

  const applyPatch = (
    documents: Map<string, SanityDocument>,
    id: string,
    patch: object,
    revision: string,
  ) => {
    const document = documents.get(id)
    if (!document) throw createHttpError(404)
    const next = new Mutation({mutations: [{patch: {id, ...patch}}]}).apply(document)
    documents.set(id, {...withDefaults({...document, ...next}), _rev: revision})
  }

  const assertRevision = (document: SanityDocument | undefined, revision: string | undefined) => {
    if (revision && document?._rev !== revision) throw createHttpError(409)
  }

  const mutate = async (
    mutations: ClientMutation[],
    {transactionId = 'unnamed'}: {transactionId?: string} = {},
  ) => {
    beforeWrite()
    const documents = new Map(documents$.value)
    mutations.forEach((mutation) => {
      if (!('patch' in mutation) || !('id' in mutation.patch)) throw new Error('Not supported')
      const {id: patchedId, ifRevisionID, ...patch} = mutation.patch
      const id = String(patchedId)
      if (!documents.has(id)) throw createHttpError(404)
      assertRevision(documents.get(id), ifRevisionID)
      applyPatch(documents, id, patch, transactionId)
    })
    transactions.push({transactionId, kind: 'mutate', body: mutations})
    documents$.next(documents)
  }

  const runAction = (documents: Map<string, SanityDocument>, action: Action, revision: string) => {
    if (action.actionType === 'sanity.action.document.edit') {
      applyPatch(documents, action.draftId, action.patch, revision)
      return
    }
    if (action.actionType === 'sanity.action.document.version.create' && 'baseId' in action) {
      const base = documents.get(String(action.baseId))
      const versionId = String(action.versionId)
      assertRevision(base, action.ifBaseRevisionId)
      if (!base || documents.has(versionId)) throw createHttpError(409)
      documents.set(versionId, {...base, _id: versionId, _rev: revision})
      return
    }
    if (action.actionType === 'sanity.action.document.create' && 'attributes' in action) {
      const {attributes, publishedId} = action
      if (documents.has(getDraftId(publishedId)) || documents.has(publishedId)) {
        throw createHttpError(409)
      }
      documents.set(attributes._id, withDefaults({...attributes, _rev: revision}))
      return
    }
    throw new Error(`Not supported: ${action.actionType}`)
  }

  const action = async (
    actions: Action | Action[],
    {transactionId = 'unnamed'}: {transactionId?: string} = {},
  ) => {
    beforeWrite()
    const documents = new Map(documents$.value)
    ;[actions].flat().forEach((item) => runAction(documents, item, transactionId))
    transactions.push({transactionId, kind: 'action', body: actions})
    documents$.next(documents)
  }

  return {
    documents$,
    transactions,
    beforeWrite,
    put,
    mutate: vi.fn(mutate),
    action: vi.fn(action),
    get: (id: string) => documents$.value.get(id),
  }
}

export interface TestServiceOptions {
  config: Partial<SingleWorkspace>
  documents?: TestDocument[]
  canvasLinks?: DocumentFacts['canvasLinks']
  release?: DocumentFacts['release']
  perspective?: Partial<PerspectiveContextValue>
  isGranted?: (permission: string, document: Partial<SanityDocument> | null) => boolean
  isConsistent?: boolean
}

/** The document service on a dataset in memory. The Studio's own document pair is replaced. */
export const createTestService = async ({
  config,
  documents,
  canvasLinks = [],
  release = null,
  perspective,
  isGranted = () => true,
  isConsistent = true,
}: TestServiceOptions) => {
  const dataset = createTestDataset(documents)

  const readFacts = vi.fn(async (_query: string, {publishedId}: {publishedId: string}) => ({
    versions: [...dataset.documents$.value.values()].filter(
      ({_id}) => getPublishedId(_id) === publishedId,
    ),
    canvasLinks,
    release,
  }))
  const baseClient = createClient({
    projectId: 'test',
    dataset: 'test',
    apiVersion: '2025-02-19',
    useCdn: false,
  })
  const client = Object.assign(baseClient, {
    fetch: readFacts,
    mutate: dataset.mutate,
    action: dataset.action,
    withConfig: () => client,
  }) as typeof baseClient
  const workspace = await getMockWorkspace({client, config})

  const isConsistent$ = new BehaviorSubject(isConsistent)
  const operationEvents$ = new Subject<OperationSuccess>()
  const reportCommit = () =>
    operationEvents$.next({
      type: 'success',
      op: 'commit',
      id: 'test',
      idPair: {publishedId: 'test', draftId: 'drafts.test'},
    })
  const commit = vi.fn(reportCommit)
  const pair: Partial<DocumentStore['pair']> = {
    consistencyStatus: () => isConsistent$,
    operationEvents: () => operationEvents$,
    editOperations: () => of({...GUARDED, commit: {disabled: false, execute: commit}}),
    editState: (id, type, version) =>
      dataset.documents$.pipe(
        map((all): EditStateFor => ({
          id,
          type,
          transactionSyncLock: null,
          draft: all.get(getDraftId(id)) ?? null,
          published: all.get(id) ?? null,
          version: (version && all.get(getVersionId(id, version))) || null,
          liveEdit: Boolean(version),
          liveEditSchemaType: workspace.schema.get(type)?.liveEdit === true,
          ready: true,
          release: version,
          scopeId: version,
        })),
      ),
  }

  const service = createDocumentService({
    getStudioState: () => ({
      workspace,
      perspective: {...perspectiveContextValueMock, ...perspective},
      router: mockUseRouterReturn,
      releases: new Map(),
    }),
    documentStore: {pair} as DocumentStore,
    grantsStore: {
      checkDocumentPermission: (permission, document) =>
        of({granted: isGranted(permission, document), reason: 'test'}),
    },
  })
  return {service, dataset, readFacts, commit, reportCommit, isConsistent$}
}
