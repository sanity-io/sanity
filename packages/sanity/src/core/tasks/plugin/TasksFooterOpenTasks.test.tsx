import {useMediaIndex} from '@sanity/ui'
import {uuid} from '@sanity/uuid'
import {render, screen} from '@testing-library/react'
import {act, Suspense} from 'react'
import {TasksModePromiseContext} from 'sanity/_singletons'
import {beforeAll, beforeEach, describe, expect, it, vi} from 'vitest'

import {LayerProvider} from '../../../ui-components/layer/LayerProvider'
import {V4ThemeBridge} from '../../studio/transitional/V4ThemeBridge'
import {type TasksMode} from '../context/enabled/types'
import {TasksNavigationProvider} from '../context/navigation/TasksNavigationProvider'
import {TasksProvider} from '../context/tasks/TasksProvider'
import {useTasksStore} from '../store/useTasksStore'
import {type TaskDocument} from '../types'
import SetActiveDocument from './structure/SetActiveDocument'
import TasksFooterOpenTasks from './TasksFooterOpenTasks'

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal()),
  useTranslation: () => ({t: (key: string) => key}),
}))

vi.mock('../../studio/workspace', () => ({
  useWorkspace: vi.fn().mockReturnValue({tasks: {enabled: true}}),
}))
vi.mock('../store/useTasksStore', () => ({useTasksStore: vi.fn()}))
vi.mock('../context/isLastPane/useIsLastPane', () => ({
  useIsLastPane: vi.fn().mockReturnValue(true),
}))
vi.mock('@sanity/ui', async () => {
  const actual = await vi.importActual('@sanity/ui')
  const useMediaIndexMock = vi.fn()
  return new Proxy(actual, {
    get: (target, property: keyof typeof actual) => {
      if (property === 'useMediaIndex') return useMediaIndexMock
      return target[property]
    },
  })
})
vi.mock('../../../ui-components/toast/useToast', async () => {
  const actual = await vi.importActual('../../../ui-components/toast/useToast')
  const useToastMock = vi.fn()
  return new Proxy(actual, {
    get: (target, property: keyof typeof actual) => {
      if (property === 'useToast') return useToastMock
      return target[property]
    },
  })
})
vi.mock('sanity/router', async () => {
  const actual = await vi.importActual('sanity/router')
  const mock = vi.fn().mockReturnValue({asPath: '/', state: {}, stickyParams: {}})
  return new Proxy(actual, {
    get: (target, property: keyof typeof actual) => {
      if (property === 'useRouter') return mock
      return target[property]
    },
  })
})

const mockUseMediaIndex = useMediaIndex as ReturnType<typeof vi.fn>
const mockUseTasksStore = useTasksStore as ReturnType<typeof vi.fn>

const createTaskMock = ({
  targetDocumentId,
  targetDocumentVersionId,
  status = 'open',
  title = 'Test task',
}: {
  targetDocumentId?: string
  targetDocumentVersionId?: string
  status?: TaskDocument['status']
  title?: string
}): TaskDocument => ({
  _type: 'tasks.task',
  _rev: uuid(),
  _updatedAt: '2024-05-15T08:11:18Z',
  _createdAt: '2024-05-15T08:08:26Z',
  _id: uuid(),
  createdByUser: '2024-05-15T08:11:21.103Z',
  authorId: 'author1',
  target: targetDocumentId
    ? {
        documentType: 'author',
        document: {
          _type: 'crossDatasetReference',
          _dataset: 'test',
          _projectId: 'ppsg7ml5',
          _weak: true,
          _ref: targetDocumentId,
        },
        documentVersionId: targetDocumentVersionId,
      }
    : undefined,
  title,
  status,
})

// The tasks mode, as `TasksStudioProvider` provides it once the feature check has answered; the
// footer reads it with `use()` under the boundary the plugin puts around it
const wrapperFor = (mode: TasksMode) => {
  const modePromise = Promise.resolve<TasksMode>(mode)
  return function Wrapper({children}: {children?: React.ReactNode}) {
    return (
      <V4ThemeBridge scheme="light">
        <LayerProvider>
          <TasksModePromiseContext value={modePromise}>
            <TasksProvider>
              <TasksNavigationProvider>
                <Suspense fallback={null}>{children}</Suspense>
              </TasksNavigationProvider>
            </TasksProvider>
          </TasksModePromiseContext>
        </LayerProvider>
      </V4ThemeBridge>
    )
  }
}

/** Mounts inside an awaited act, so React resumes the footer once the mode promise has settled */
async function renderFooter(ui: React.ReactElement, mode: TasksMode = 'default') {
  let result!: ReturnType<typeof render>
  // oxlint-disable-next-line testing-library/no-unnecessary-act -- the footer suspends on the mode promise; React only resumes it inside an awaited act
  await act(async () => {
    result = render(ui, {wrapper: wrapperFor(mode)})
  })
  return result
}

describe('TasksFooterOpenTasks', () => {
  const setUpMocks = ({
    tasks = [],
    mediaIndex = 3,
  }: {
    tasks?: TaskDocument[]
    mediaIndex?: number
  }) => {
    mockUseTasksStore.mockReturnValue({
      data: tasks,
      error: null,
      isLoading: false,
      dispatch: vi.fn(),
    })
    mockUseMediaIndex.mockReturnValue(mediaIndex)
  }
  beforeAll(() => {
    vi.useFakeTimers()
  })
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders null if there are no pending tasks', async () => {
    setUpMocks({tasks: []})
    const {container} = await renderFooter(<TasksFooterOpenTasks />)
    // The bridge's v4 ToastProvider draws a list of its own
    expect(container.querySelectorAll(':scope > :not([data-ui="ToastProvider"])')).toHaveLength(0)
  })
  it('renders the button if it has tasks and an active document', async () => {
    setUpMocks({tasks: [createTaskMock({targetDocumentId: 'doc1'})]})
    await renderFooter(
      <>
        <TasksFooterOpenTasks />
        <SetActiveDocument documentId="doc1" documentType="author" />
      </>,
    )

    // Awaited: the footer calls `use()` while re-rendering, which a sync act would stop flushing on
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
  it('renders nothing when the feature check failed, even with open tasks for the active document', async () => {
    // The providers are mounted in every mode, so the store can still answer; a `null` mode fails
    // closed here like the sidebar this button would open
    setUpMocks({tasks: [createTaskMock({targetDocumentId: 'doc1'})]})
    const {container} = await renderFooter(
      <>
        <TasksFooterOpenTasks />
        <SetActiveDocument documentId="doc1" documentType="author" />
      </>,
      null,
    )

    // Awaited: the footer calls `use()` while re-rendering, which a sync act would stop flushing on
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    // The bridge's v4 ToastProvider draws a list of its own
    expect(container.querySelectorAll(':scope > :not([data-ui="ToastProvider"])')).toHaveLength(0)
  })
  it('should not render the button if it has tasks and no active document', async () => {
    setUpMocks({tasks: [createTaskMock({targetDocumentId: 'doc1'})]})
    const {container} = await renderFooter(<TasksFooterOpenTasks />)

    // Awaited: the footer calls `use()` while re-rendering, which a sync act would stop flushing on
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    // The bridge's v4 ToastProvider draws a list of its own
    expect(container.querySelectorAll(':scope > :not([data-ui="ToastProvider"])')).toHaveLength(0)
  })

  it('renders button with badge when mediaIndex is less than 3', async () => {
    setUpMocks({tasks: [createTaskMock({targetDocumentId: 'doc1'})], mediaIndex: 2})
    await renderFooter(
      <>
        <TasksFooterOpenTasks />
        <SetActiveDocument documentId="doc1" documentType="author" />
      </>,
    )

    // Awaited: the footer calls `use()` while re-rendering, which a sync act would stop flushing on
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByRole('button')).toBeInTheDocument()
    expect(screen.getByTestId('tasks-badge')).toBeInTheDocument()
  })

  it('renders the button when a version document is active and the task targets that version', async () => {
    setUpMocks({
      tasks: [createTaskMock({targetDocumentId: 'doc1', targetDocumentVersionId: 'rRelease1'})],
    })
    await renderFooter(
      <>
        <TasksFooterOpenTasks />
        <SetActiveDocument documentId="versions.rRelease1.doc1" documentType="author" />
      </>,
    )

    // Awaited: the footer calls `use()` while re-rendering, which a sync act would stop flushing on
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('does not render the button when the task targets a version but the base document is active', async () => {
    setUpMocks({
      tasks: [createTaskMock({targetDocumentId: 'doc1', targetDocumentVersionId: 'rRelease1'})],
    })
    const {container} = await renderFooter(
      <>
        <TasksFooterOpenTasks />
        <SetActiveDocument documentId="doc1" documentType="author" />
      </>,
    )

    // Awaited: the footer calls `use()` while re-rendering, which a sync act would stop flushing on
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    // The bridge's v4 ToastProvider draws a list of its own
    expect(container.querySelectorAll(':scope > :not([data-ui="ToastProvider"])')).toHaveLength(0)
  })

  it('does not render the button when a version document is active but the task targets the base document', async () => {
    setUpMocks({tasks: [createTaskMock({targetDocumentId: 'doc1'})]})
    const {container} = await renderFooter(
      <>
        <TasksFooterOpenTasks />
        <SetActiveDocument documentId="versions.rRelease1.doc1" documentType="author" />
      </>,
    )

    // Awaited: the footer calls `use()` while re-rendering, which a sync act would stop flushing on
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    // The bridge's v4 ToastProvider draws a list of its own
    expect(container.querySelectorAll(':scope > :not([data-ui="ToastProvider"])')).toHaveLength(0)
  })

  it('does not render the button when the task targets a different version of the active document', async () => {
    setUpMocks({
      tasks: [createTaskMock({targetDocumentId: 'doc1', targetDocumentVersionId: 'rRelease1'})],
    })
    const {container} = await renderFooter(
      <>
        <TasksFooterOpenTasks />
        <SetActiveDocument documentId="versions.rRelease2.doc1" documentType="author" />
      </>,
    )

    // Awaited: the footer calls `use()` while re-rendering, which a sync act would stop flushing on
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    // The bridge's v4 ToastProvider draws a list of its own
    expect(container.querySelectorAll(':scope > :not([data-ui="ToastProvider"])')).toHaveLength(0)
  })
})
