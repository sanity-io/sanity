import {render, screen} from '@testing-library/react'
import {act} from 'react'
import {TasksModePromiseContext, TasksNavigationContext} from 'sanity/_singletons'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {KitProvider, LayerProvider, useMediaIndex} from '../../../ui-kit'
import {type Tool} from '../../config/types'
import {type TasksMode} from '../context/enabled/types'
import {type TasksNavigationContextValue} from '../context/navigation/types'
import TasksStudioActiveToolLayout from './TasksStudioActiveToolLayout'

vi.mock(import('../../../ui-kit/hooks/useMediaIndex'), async (importOriginal) => ({
  ...(await importOriginal()),
  useMediaIndex: vi.fn(() => 2),
}))

const tool: Tool = {name: 'structure', title: 'Structure', component: () => null}

afterEach(() => {
  vi.mocked(useMediaIndex).mockReturnValue(2)
})

const openSidebar = {
  state: {
    activeTabId: 'assigned',
    viewMode: 'list',
    selectedTask: null,
    isOpen: true,
    duplicateTaskValues: null,
  },
  setActiveTab: vi.fn(),
  setViewMode: vi.fn(),
  handleCloseTasks: vi.fn(),
  handleCopyLinkToTask: vi.fn(),
  handleOpenTasks: vi.fn(),
} satisfies TasksNavigationContextValue

describe('TasksStudioActiveToolLayout', () => {
  it('shows the sidebar as loading while the feature check is pending, next to the tool', async () => {
    // The sidebar can be open before the check settles (a `?sidebar=tasks` link, the navbar
    // button right after the first paint), so the boundary around it must not fall back to nothing
    const pending = new Promise<TasksMode>(() => {})

    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the sidebar suspends on the mode promise
    await act(async () => {
      render(
        <KitProvider>
          <LayerProvider>
            <TasksModePromiseContext value={pending}>
              <TasksNavigationContext value={openSidebar}>
                <TasksStudioActiveToolLayout
                  activeTool={tool}
                  renderDefault={() => <div data-testid="tool" />}
                />
              </TasksNavigationContext>
            </TasksModePromiseContext>
          </LayerProvider>
        </KitProvider>,
      )
    })

    expect(screen.getByTestId('tool')).toBeInTheDocument()
    expect(screen.getByTestId('tasks-sidebar-loading')).toBeInTheDocument()
  })
})
