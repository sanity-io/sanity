import {createClient, type ReleaseDocument} from '@sanity/client'
import {
  type CurrentUser,
  defineArrayMember,
  defineField,
  defineType,
  type Path,
  type SanityDocument,
  type ValidationMarker,
} from '@sanity/types'
import {of} from 'rxjs'
import {type RouterContextValue} from 'sanity/router'
import {vi} from 'vitest'

import {type PresentationPluginOptions} from '../../../../presentation/types'
import {type Tool, type Workspace} from '../../../config/types'
import {perspectiveContextValueMock} from '../../../perspective/__mocks__/usePerspective.mock'
import {type PerspectiveContextValue} from '../../../perspective/types'
import {createPathObserver} from '../../../preview/createPathObserver'
import {createPreviewObserver} from '../../../preview/createPreviewObserver'
import {type DocumentPreviewStore} from '../../../preview/documentPreviewStore'
import {
  activeASAPRelease,
  activeScheduledRelease,
} from '../../../releases/__fixtures__/release.fixture'
import {createSchema} from '../../../schema/createSchema'
import {getDraftId, getPublishedId, getVersionFromId, getVersionId} from '../../../util/draftUtils'
import {createExecuteCallback} from '../../browser/createExecuteCallback'
import {createRegistry} from '../../runtime/createRegistry'
import {
  type AgentTool,
  type AgentToolFactory,
  type CapabilityTargetDocument,
  type DocumentService,
  type OpenDocument,
  type WebMcpRuntime,
  type WebMcpStudioState,
} from '../../types'

export const schema = createSchema({
  name: 'test',
  types: [
    defineType({
      name: 'article',
      title: 'News story',
      type: 'document',
      fields: [
        defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
        defineField({
          name: 'status',
          type: 'string',
          options: {list: ['draft', {value: 'live', title: 'On the site'}]},
        }),
        defineField({
          name: 'slug',
          type: 'slug',
          readOnly: ({document}) => Boolean(document?.title),
        }),
        defineField({name: 'body', type: 'text', description: 'The story itself'}),
        defineField({name: 'author', type: 'reference', to: [{type: 'author'}]}),
        defineField({
          name: 'seo',
          type: 'object',
          fields: [defineField({name: 'metaTitle', title: 'Search title', type: 'string'})],
        }),
        defineField({
          name: 'content',
          type: 'array',
          of: [
            defineArrayMember({
              name: 'hero',
              type: 'object',
              fields: [defineField({name: 'heading', type: 'string', hidden: true})],
            }),
            defineArrayMember({
              name: 'quote',
              type: 'object',
              fields: [defineField({name: 'text', type: 'text'})],
            }),
          ],
        }),
      ],
      preview: {select: {title: 'title', subtitle: 'author.name'}},
    }),
    defineType({
      name: 'sanity.previewUrlSecret',
      type: 'document',
      fields: [defineField({name: 'secret', type: 'string'})],
    }),
    defineType({
      name: 'author',
      type: 'document',
      fields: [defineField({name: 'name', type: 'string'})],
    }),
    defineType({
      name: 'broken',
      type: 'document',
      fields: [defineField({name: 'name', type: 'string'})],
      preview: {
        select: {title: 'name'},
        prepare: () => {
          throw new Error('Cannot prepare')
        },
      },
    }),
  ],
})

const createDocument = (_id: string, _type: string, fields: Record<string, unknown>) =>
  ({
    _id,
    _type,
    _rev: `rev-${_id}`,
    _createdAt: '2026-01-01T00:00:00Z',
    _updatedAt: '2026-01-02T00:00:00Z',
    ...fields,
  }) satisfies SanityDocument

const DEFAULT_DOCUMENTS = [
  createDocument('drafts.article-1', 'article', {
    title: 'Draft title',
    author: {_type: 'reference', _ref: 'author-1'},
    content: [{_type: 'hero', _key: 'a', heading: 'Hello'}],
  }),
  createDocument('article-1', 'article', {title: 'Published title'}),
  createDocument('versions.rASAP.article-1', 'article', {title: 'Release title'}),
  createDocument('article-2', 'article', {title: 'Only published'}),
  createDocument('author-1', 'author', {name: 'Ada'}),
  createDocument('broken-1', 'broken', {name: 'Broken'}),
]

const structureTool = {name: 'structure', title: 'Structure'} as Tool

export const createPresentationTool = (options: PresentationPluginOptions): Tool =>
  ({
    name: 'presentation',
    title: 'Presentation',
    options,
    __internalApplicationType: 'sanity/presentation',
  }) as Tool

export const createOpenDocument = (document: Partial<OpenDocument> = {}): OpenDocument => ({
  documentId: 'article-1',
  documentType: 'article',
  version: 'drafts',
  variant: null,
  getFocusPath: () => null,
  listActions: () => [],
  requestAction: () => ({status: 'blocked', code: 'ACTION_NOT_FOUND', message: ''}),
  ...document,
})

export const createValidationMarker = (path: Path, message: string): ValidationMarker => ({
  level: 'error',
  path,
  message,
})

interface TestRuntimeOptions {
  documents?: SanityDocument[]
  perspective?: Partial<PerspectiveContextValue>
  releases?: ReleaseDocument[]
  routerState?: RouterContextValue['state']
  tools?: Tool[]
  validation?: ValidationMarker[]
  isSaved?: boolean
  searchHits?: {_id: string; _type: string}[]
}

/** A Studio with the documents above, in the shape that tools see it. */
export const createToolTestRuntime = ({
  documents = DEFAULT_DOCUMENTS,
  perspective,
  releases = [activeASAPRelease, activeScheduledRelease],
  routerState = {tool: 'structure'},
  tools = [structureTool],
  validation = [],
  isSaved = true,
  searchHits = [],
}: TestRuntimeOptions = {}) => {
  const find = (id: string): SanityDocument | null =>
    documents.find((document) => document._id === id) ?? null
  const findVisible = (id: string, stack: readonly unknown[] = ['published']) =>
    [
      ...stack.map((version) =>
        find(version === 'drafts' ? getDraftId(id) : getVersionId(id, String(version))),
      ),
      find(id),
    ].find((document) => document !== null) ?? null

  const observePaths = createPathObserver({
    observeFields: (id, _fields, _apiConfig, stack) =>
      of(stack ? findVisible(id, stack) : find(id)),
  })
  const previewStore = {
    observePaths,
    observeForPreview: createPreviewObserver({
      observePaths,
      observeDocumentTypeFromId: (id) => of(findVisible(id, ['drafts'])?._type),
    }),
    observeVersionDocumentIds: (publishedId: string) =>
      of(documents.map(({_id}) => _id).filter((id) => getPublishedId(id) === publishedId)),
  } as Partial<DocumentPreviewStore> as DocumentPreviewStore

  const fetch = vi.fn(async (_query: string, {ids}: {ids: string[]}) => ids.filter(find))
  const search = vi.fn((_query: string, _params: object, _options: object) => of(searchHits))
  const client = createClient({projectId: 'project', dataset: 'dataset', apiVersion: '2025-02-19'})
  Object.assign(client, {fetch, observable: {fetch: search}, withConfig: () => client})

  const router = {
    state: routerState,
    navigate: vi.fn(),
    navigateUrl: vi.fn(),
    resolveIntentLink: vi.fn(() => '/intent/edit'),
  } as Partial<RouterContextValue> as RouterContextValue

  const state: WebMcpStudioState = {
    workspace: {
      name: 'default',
      title: 'Test Studio',
      basePath: '/test',
      projectId: 'project',
      dataset: 'dataset',
      currentUser: {
        id: 'user-1',
        name: 'Ada',
        email: 'ada@example.com',
        roles: [{name: 'editor', title: 'Editor'}],
      } as CurrentUser,
      schema,
      tools,
      search: {strategy: 'groq2024', filters: [], operators: []},
      document: {drafts: {enabled: true}} as Partial<
        Workspace['document']
      > as Workspace['document'],
      getClient: () => client,
    } as Partial<Workspace> as Workspace,
    perspective: {...perspectiveContextValueMock, ...perspective},
    router,
    previewStore,
    releases: new Map(releases.map((release) => [release._id, release])),
  }

  const resolve = vi.fn<DocumentService['resolve']>(async ({documentId, version}) => {
    const id = getPublishedId(documentId)
    const prefixed = documentId === getDraftId(id) ? 'drafts' : getVersionFromId(documentId)
    const resolved = version ?? prefixed ?? state.perspective.bundle
    const draft = find(getDraftId(id))
    const published = find(id)
    const contents = new Map([
      ['drafts', draft ?? published],
      ['published', published],
    ])
    const current = contents.has(resolved)
      ? (contents.get(resolved) ?? null)
      : (find(getVersionId(id, resolved)) ?? draft ?? published)
    const type = (current ?? draft ?? published)?._type ?? 'unknown'
    return {
      id,
      type,
      version: resolved,
      current,
      draft,
      published,
      revision: current?._rev ?? null,
      edit: vi.fn(),
      publish: vi.fn(),
    } satisfies CapabilityTargetDocument
  })

  const runtime = {
    getStudioState: () => state,
    documents: {resolve} as Partial<DocumentService> as DocumentService,
    documentStore: {
      pair: {
        validation: (id: string) => of({isValidating: false, validation, revision: find(id)?._rev}),
        consistencyStatus: () => of(isSaved),
      },
    } as Partial<
      Record<keyof WebMcpRuntime['documentStore'], unknown>
    > as WebMcpRuntime['documentStore'],
    openDocuments: createRegistry<OpenDocument>(),
    componentTools: createRegistry<AgentTool>(),
  } as Partial<WebMcpRuntime> as WebMcpRuntime

  return {runtime, state, router, resolve, search, fetch}
}

export const createTestDocument = createDocument

/** Calls a tool the way a browser does. */
export const callTool = async (
  createTool: AgentToolFactory,
  runtime: WebMcpRuntime,
  input: Record<string, unknown> = {},
): Promise<unknown> => {
  const tool = createTool(runtime)
  if (!tool) throw new Error('The tool is not registered')
  return createExecuteCallback(tool)(input)
}
