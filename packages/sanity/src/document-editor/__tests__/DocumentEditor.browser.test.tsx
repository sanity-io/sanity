import {defineField, defineType, type SanityDocument} from '@sanity/types'
import {createMemoryHistory} from 'history'
import {type ReactNode, useMemo, useState} from 'react'
import {concat, delay, NEVER, of} from 'rxjs'
import {definePlugin} from 'sanity'
import {AddonDatasetContext, CommentsModePromiseContext} from 'sanity/_singletons'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {testHelpers} from '../../../test/browser/testHelpers'
import {TestWrapper} from '../../../test/browser/TestWrapper'
import {createMockSanityClient} from '../../../test/mocks/mockSanityClient'
import {type CommentsMode} from '../../core/comments/context/enabled/types'
import {type WorkspaceSummary} from '../../core/config/types'
import {studioDefaultLocaleResources} from '../../core/i18n/bundles/studio'
import {LocaleProvider} from '../../core/i18n/components/LocaleProvider'
import {DocumentLimitUpsellProvider} from '../../core/limits/context/documents/DocumentLimitUpsellProvider'
import {administrator} from '../../core/store/grants/debug/exampleGrants'
import {AppIdCacheProvider} from '../../core/store/studio-app/AppIdCacheProvider'
import {ActiveWorkspaceMatcherProvider} from '../../core/studio/activeWorkspaceMatcher/ActiveWorkspaceMatcherProvider'
import {useWorkspace} from '../../core/studio/workspace'
import {usePublishAction} from '../actions/documentActions/PublishAction'
import {VALIDATION_INSPECTOR_NAME} from '../constants'
import {DocumentEditor} from '../DocumentEditor'
import {validationInspector} from '../inspectors/validation'
import {type DocumentEditorParams} from '../standalone/StandalonePaneRouterProvider'

const {settleChromaticEndState} = testHelpers()

const article = defineType({
  name: 'article',
  type: 'document',
  title: 'Article',
  fields: [
    defineField({name: 'title', type: 'string', title: 'Title'}),
    defineField({name: 'summary', type: 'text', title: 'Summary', rows: 2}),
  ],
})

const schemaTypes = [article]

const DOCUMENT_ID = 'article-1'

const articleDraft: SanityDocument = {
  _id: `drafts.${DOCUMENT_ID}`,
  _type: 'article',
  _createdAt: '2025-01-02T12:00:00Z',
  _updatedAt: '2025-01-03T12:00:00Z',
  _rev: 'rev-1',
  title: 'Spring launch article',
  summary: 'Everything that ships with the spring launch.',
}

const OTHER_DOCUMENT_ID = 'article-2'

const otherArticleDraft: SanityDocument = {
  ...articleDraft,
  _id: `drafts.${OTHER_DOCUMENT_ID}`,
  title: 'Summer launch article',
}

/** Registers what `structureTool()` registers for the editor that this test needs. */
const editorDefaults = definePlugin({
  name: 'test-document-editor-defaults',
  document: {
    actions: (prev) => [usePublishAction, ...prev],
    inspectors: (prev) => [validationInspector, ...prev],
  },
})

/** A client whose document listener stays open and that returns the draft of the article. */
function createDocumentClient() {
  const client = createMockSanityClient({
    requests: {'/acl': administrator},
    requestCallback: ({url}) => {
      if (url.includes('/events/documents/')) {
        return {statusCode: 200, data: {events: {}, nextCursor: ''}}
      }
      if (url.endsWith('/applications')) return {statusCode: 200, data: []}
      return undefined
    },
  })
  const documents: Record<string, SanityDocument> = {
    [articleDraft._id]: articleDraft,
    [otherArticleDraft._id]: otherArticleDraft,
  }
  // The real client answers asynchronously, and the document pair subscribes to its listener in
  // several places before the first event arrives
  Object.assign(client.observable, {
    config: client.config,
    getDocuments: (ids: string[]) => of(ids.map((id) => documents[id] ?? null)).pipe(delay(0)),
    listen: () => concat(of({type: 'welcome'}).pipe(delay(0)), NEVER),
  })
  return client
}

function noop() {}

const addonDataset = {
  createAddonDataset: async () => null,
  isCreatingDataset: false,
  client: null,
  ready: true,
  error: null,
}

// A failed feature check: comments stay out of the way, as the comments plugin's provider leaves them
const commentsMode: Promise<CommentsMode> = Object.assign(Promise.resolve(null), {
  status: 'fulfilled' as const,
  value: null,
})

/** What the studio provides above a tool that `TestWrapper` does not: the editor reads it. */
function StudioContexts({children}: {children: ReactNode}) {
  const workspace = useWorkspace()
  const history = useMemo(() => createMemoryHistory(), [])
  const activeWorkspace = {
    name: workspace.name,
    title: workspace.title,
    basePath: workspace.basePath,
    projectId: workspace.projectId,
    dataset: workspace.dataset,
  } as WorkspaceSummary

  return (
    <LocaleProvider>
      <AppIdCacheProvider>
        <ActiveWorkspaceMatcherProvider
          activeWorkspace={activeWorkspace}
          history={history}
          setActiveWorkspace={noop}
        >
          <AddonDatasetContext value={addonDataset}>
            <CommentsModePromiseContext value={commentsMode}>
              <DocumentLimitUpsellProvider>{children}</DocumentLimitUpsellProvider>
            </CommentsModePromiseContext>
          </AddonDatasetContext>
        </ActiveWorkspaceMatcherProvider>
      </AppIdCacheProvider>
    </LocaleProvider>
  )
}

// The tasks plugin needs the studio's tasks providers, which the test does not render
const workspaceOptions = {tasks: {enabled: false}}

function renderEditor(element: React.JSX.Element) {
  return render(
    <TestWrapper
      client={createDocumentClient()}
      i18nBundles={[studioDefaultLocaleResources]}
      plugins={[editorDefaults()]}
      schemaTypes={schemaTypes}
      workspaceOptions={workspaceOptions}
    >
      <StudioContexts>
        <div style={{height: 600}}>{element}</div>
      </StudioContexts>
    </TestWrapper>,
  )
}

function ControlledEditor() {
  const [params, setParams] = useState<DocumentEditorParams>({})
  return (
    <>
      <output data-testid="params">{JSON.stringify(params)}</output>
      <button onClick={() => setParams({inspect: VALIDATION_INSPECTOR_NAME})} type="button">
        Inspect validation
      </button>
      <DocumentEditor
        documentId={DOCUMENT_ID}
        documentType="article"
        onParamsChange={setParams}
        params={params}
      />
    </>
  )
}

function DocumentSwitcher() {
  const [documentId, setDocumentId] = useState(DOCUMENT_ID)
  return (
    <>
      <button onClick={() => setDocumentId(OTHER_DOCUMENT_ID)} type="button">
        Open the other article
      </button>
      <DocumentEditor
        defaultParams={{inspect: VALIDATION_INSPECTOR_NAME}}
        documentId={documentId}
        documentType="article"
      />
    </>
  )
}

describe('DocumentEditor', () => {
  it('renders the header, the form and the document actions outside Structure', async () => {
    await renderEditor(<DocumentEditor documentId={DOCUMENT_ID} documentType="article" />)

    const editor = page.getByTestId('document-pane')
    await expect
      .element(editor.getByRole('textbox', {name: 'Title'}))
      .toHaveValue('Spring launch article')
    await expect.element(editor.getByTestId('document-perspective-list')).toBeInTheDocument()
    await expect.element(editor.getByTestId('action-publish')).toBeInTheDocument()
    await expect.element(editor.getByTestId('pane-footer')).toBeInTheDocument()
    await settleChromaticEndState()
  })

  it('opens the inspector from its params, and closes it through them', async () => {
    await renderEditor(<ControlledEditor />)

    const editor = page.getByTestId('document-pane')
    await expect
      .element(editor.getByRole('textbox', {name: 'Title'}))
      .toHaveValue('Spring launch article')

    await page.getByRole('button', {name: 'Inspect validation'}).click()
    await expect
      .element(page.getByRole('complementary').getByText('No validation errors'))
      .toBeInTheDocument()

    await page.getByRole('complementary').getByRole('button', {name: 'Close'}).click()
    await expect.element(page.getByTestId('params')).toHaveTextContent('{}')
    await expect.element(page.getByRole('complementary')).not.toBeInTheDocument()
  })

  it('hides the perspective picker when the feature is off', async () => {
    await renderEditor(
      <DocumentEditor
        documentId={DOCUMENT_ID}
        documentType="article"
        features={{perspectivePicker: false}}
      />,
    )

    const editor = page.getByTestId('document-pane')
    await expect
      .element(editor.getByRole('textbox', {name: 'Title'}))
      .toHaveValue('Spring launch article')
    await expect.element(editor.getByTestId('document-perspective-list')).not.toBeInTheDocument()
    await expect.element(editor.getByTestId('action-publish')).toBeInTheDocument()
  })

  it('starts the next document from the default params, not the params of the previous one', async () => {
    await renderEditor(<DocumentSwitcher />)

    await expect
      .element(page.getByRole('complementary').getByText('No validation errors'))
      .toBeInTheDocument()
    await page.getByRole('complementary').getByRole('button', {name: 'Close'}).click()
    await expect.element(page.getByRole('complementary')).not.toBeInTheDocument()

    await page.getByRole('button', {name: 'Open the other article'}).click()
    await expect
      .element(page.getByTestId('document-pane').getByRole('textbox', {name: 'Title'}))
      .toHaveValue('Summer launch article')
    await expect
      .element(page.getByRole('complementary').getByText('No validation errors'))
      .toBeInTheDocument()
  })
})
