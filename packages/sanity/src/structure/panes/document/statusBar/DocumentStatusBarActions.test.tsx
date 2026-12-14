import {render, screen} from '@testing-library/react'
import {act, type ComponentType} from 'react'
import {DocumentActionsStateContext, TasksModePromiseContext} from 'sanity/_singletons'
import {beforeAll, beforeEach, describe, expect, it, type MockedFunction, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {usePaneRouter} from '../../../components/paneRouter/usePaneRouter'
import {type ResolvedAction} from '../../../components/RenderActionCollectionState'
import {structureUsEnglishLocaleBundle} from '../../../i18n'
import {isDisabled} from '../__tests__/isDisabled'
import {type DocumentPaneContextValue} from '../DocumentPaneContext'
import {useDocumentPane} from '../useDocumentPane'
import {DocumentStatusBarActions} from './DocumentStatusBarActions'

// The component imports the hook relatively (it is an internal), so the source module is mocked
vi.mock(
  '../../../../core/singleDocRelease/hooks/usePausedScheduledDraft',
  async (importOriginal) => ({
    ...(await importOriginal()),
    usePausedScheduledDraft: vi.fn(() => ({isPaused: false, currentRelease: undefined})),
  }),
)

vi.mock('../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

vi.mock('../../../components/paneRouter/usePaneRouter', () => ({
  usePaneRouter: vi.fn(() => ({
    params: {},
    setParams: vi.fn(),
  })),
}))

// The real footer needs the tasks store and navigation providers; this test only cares about
// whether the status bar mounts it, which the lazy import and the mode promise decide.
// The counter runs inside the mock factory, which Vitest calls once per module evaluation.
// The pending-mode test has to be the first one that imports the footer, so a count of 1
// means that test's preload started the load.
const tasksFooterLoads = vi.hoisted(() => ({count: 0}))
vi.mock('../../../../core/tasks/plugin/TasksFooterOpenTasks', () => {
  tasksFooterLoads.count += 1
  return {default: () => <div data-testid="tasks-footer-open-tasks" />}
})

const mockUseDocumentPane = useDocumentPane as MockedFunction<typeof useDocumentPane>
const mockUsePaneRouter = usePaneRouter as MockedFunction<typeof usePaneRouter>

const PUBLISH_ACTION: ResolvedAction = {
  label: 'Publish',
  onHandle: vi.fn(),
  action: 'publish',
}

function buildDocumentPaneValue(
  overrides: Partial<DocumentPaneContextValue> = {},
): DocumentPaneContextValue {
  return {
    displayed: {_id: 'doc-123', _type: 'author'},
    documentId: 'doc-123',
    documentType: 'author',
    connectionState: 'connected',
    editState: {
      id: 'doc-123',
      type: 'author',
      transactionSyncLock: {enabled: false},
      liveEdit: false,
      ready: true,
      draft: {_id: 'drafts.doc-123', _type: 'author'},
      published: {_id: 'doc-123', _type: 'author'},
      version: undefined,
    },
    ...overrides,
  } as DocumentPaneContextValue
}

let TestProvider: ComponentType<{children: React.ReactNode}>

function renderActions(states: ResolvedAction[]) {
  return render(
    <DocumentActionsStateContext.Provider value={states}>
      <DocumentStatusBarActions />
    </DocumentActionsStateContext.Provider>,
    {wrapper: TestProvider},
  )
}

// Mounts with the tasks mode promise `TasksStudioProvider` would provide. The footer suspends on
// that promise and on its lazy chunk, so the mount has to happen inside an awaited async `act`.
async function renderActionsWithTasksMode(
  states: ResolvedAction[],
  tasksModePromise: Promise<'default' | 'upsell' | null>,
) {
  // oxlint-disable-next-line testing-library/no-unnecessary-act -- see the note above
  await act(async () => {
    render(
      <TasksModePromiseContext value={tasksModePromise}>
        <DocumentActionsStateContext.Provider value={states}>
          <DocumentStatusBarActions />
        </DocumentActionsStateContext.Provider>
      </TasksModePromiseContext>,
      {wrapper: TestProvider},
    )
  })
}

beforeAll(async () => {
  TestProvider = await createTestProvider({
    resources: [structureUsEnglishLocaleBundle],
  })
})

describe('DocumentStatusBarActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseDocumentPane.mockReturnValue(buildDocumentPaneValue())
    mockUsePaneRouter.mockReturnValue({params: {}, setParams: vi.fn()} as never)
  })

  it('renders the primary action when actions are present', () => {
    renderActions([PUBLISH_ACTION])

    expect(screen.getByTestId('action-publish')).toBeInTheDocument()
    expect(screen.queryByTestId('action-menu-button')).not.toBeInTheDocument()
  })

  it('greys every action when the bar is disabled', () => {
    render(
      <DocumentActionsStateContext.Provider value={[PUBLISH_ACTION]}>
        <DocumentStatusBarActions disabled />
      </DocumentActionsStateContext.Provider>,
      {wrapper: TestProvider},
    )

    expect(isDisabled(screen.getByTestId('action-publish'))).toBe(true)
  })

  describe('live-edit documents', () => {
    beforeEach(() => {
      const value = buildDocumentPaneValue()
      mockUseDocumentPane.mockReturnValue({
        ...value,
        editState: {...value.editState!, liveEdit: true, liveEditSchemaType: true, draft: null},
      })
    })

    it('promotes the first action as primary when it is a custom action', () => {
      renderActions([
        {label: 'View ticket', onHandle: vi.fn()},
        {label: 'Duplicate', onHandle: vi.fn(), action: 'duplicate'},
      ])

      expect(screen.getByTestId('action-viewticket')).toBeInTheDocument()
      expect(screen.getByTestId('action-menu-button')).toBeInTheDocument()
    })

    it('keeps a Sanity-defined first action in the menu', () => {
      renderActions([
        {label: 'Duplicate', onHandle: vi.fn(), action: 'duplicate'},
        {label: 'Delete', onHandle: vi.fn(), action: 'delete'},
      ])

      expect(screen.queryByTestId('action-duplicate')).not.toBeInTheDocument()
      expect(screen.getByTestId('action-menu-button')).toBeInTheDocument()
    })
  })

  describe('variant documents with a forced live edit', () => {
    beforeEach(() => {
      const value = buildDocumentPaneValue()
      // A variant that is published but not yet drafted: the variant's version slot forces
      // `liveEdit`, but the schema type is not live edit.
      mockUseDocumentPane.mockReturnValue({
        ...value,
        editState: {
          ...value.editState!,
          liveEdit: true,
          liveEditSchemaType: false,
          version: null,
          draft: null,
        },
      })
    })

    it('keeps a Sanity-defined first action such as Publish as primary', () => {
      renderActions([
        {...PUBLISH_ACTION, disabled: true},
        {label: 'Duplicate', onHandle: vi.fn(), action: 'duplicate'},
      ])

      expect(screen.getByTestId('action-publish')).toBeInTheDocument()
      expect(screen.getByTestId('action-menu-button')).toBeInTheDocument()
    })

    it('keeps Duplicate in the menu when the variant has nothing to publish', () => {
      // Publish returns nothing for a variant with neither a draft nor a published version, so
      // Duplicate comes first; it must not take the primary slot.
      renderActions([
        {label: 'Duplicate', onHandle: vi.fn(), action: 'duplicate'},
        {label: 'Delete', onHandle: vi.fn(), action: 'delete'},
      ])

      expect(screen.queryByTestId('action-duplicate')).not.toBeInTheDocument()
      expect(screen.getByTestId('action-menu-button')).toBeInTheDocument()
    })
  })

  describe('tasks footer', () => {
    it('keeps the other actions visible and starts the footer chunk while the tasks mode is still pending', async () => {
      expect(tasksFooterLoads.count).toBe(0)
      // Never settles, so a Suspense boundary wrapped around the whole action row would hide Publish.
      const pending = new Promise<'default'>(() => {})
      // oxlint-disable-next-line testing-library/no-unnecessary-act -- the footer suspends on the mode promise; a sync act stops flushing at that `use()`
      await act(async () => {
        render(
          <TasksModePromiseContext value={pending}>
            <DocumentActionsStateContext.Provider value={[PUBLISH_ACTION]}>
              <DocumentStatusBarActions />
            </DocumentActionsStateContext.Provider>
          </TasksModePromiseContext>,
          {wrapper: TestProvider},
        )
      })

      expect(screen.getByTestId('action-publish')).toBeInTheDocument()
      expect(screen.queryByTestId('tasks-footer-open-tasks')).not.toBeInTheDocument()
      // The preload is fired from an effect and the mock factory runs when that import settles.
      await expect.poll(() => tasksFooterLoads.count).toBe(1)
    })

    it('does not mount the footer when the tasks plugin is not part of the workspace', () => {
      renderActions([PUBLISH_ACTION])

      // Without a mode promise there is nothing to suspend on, so the actions render synchronously
      expect(screen.getByTestId('action-publish')).toBeInTheDocument()
      expect(screen.queryByTestId('tasks-footer-open-tasks')).not.toBeInTheDocument()
    })

    it('mounts the footer once the tasks mode has settled', async () => {
      await renderActionsWithTasksMode([PUBLISH_ACTION], Promise.resolve('default'))

      expect(await screen.findByTestId('tasks-footer-open-tasks')).toBeInTheDocument()
      expect(screen.getByTestId('action-publish')).toBeInTheDocument()
    })

    it('mounts the footer in upsell mode', async () => {
      await renderActionsWithTasksMode([PUBLISH_ACTION], Promise.resolve('upsell'))

      expect(await screen.findByTestId('tasks-footer-open-tasks')).toBeInTheDocument()
    })

    it('leaves the footer out when the feature check failed', async () => {
      await renderActionsWithTasksMode([PUBLISH_ACTION], Promise.resolve(null))

      expect(screen.getByTestId('action-publish')).toBeInTheDocument()
      expect(screen.queryByTestId('tasks-footer-open-tasks')).not.toBeInTheDocument()
    })
  })
})
