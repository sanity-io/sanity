import {TasksModePromiseContext, TasksNavigationContext} from 'sanity/_singletons'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'

import {KitProvider, LayerProvider, useMediaIndex} from '../../../ui-kit'
import {type Tool} from '../../config/types'
import {type TasksMode} from '../context/enabled/types'
import {type TasksNavigationContextValue} from '../context/navigation/types'
import TasksStudioActiveToolLayout from './TasksStudioActiveToolLayout'

vi.mock(import('../../../ui-kit/hooks/useMediaIndex'), async (importOriginal) => ({
  ...(await importOriginal()),
  useMediaIndex: vi.fn(() => 0),
}))

const tool: Tool = {name: 'structure', title: 'Structure', component: () => null}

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
  it('locks the structure pane layout while the fullscreen sidebar is open', async () => {
    vi.mocked(useMediaIndex).mockReturnValue(0)
    const pending = new Promise<TasksMode>(() => {})

    const screen = await render(
      <KitProvider>
        <LayerProvider>
          <TasksModePromiseContext value={pending}>
            <TasksNavigationContext value={openSidebar}>
              <TasksStudioActiveToolLayout
                activeTool={tool}
                renderDefault={() => <div data-testid="pane-layout" data-ui="PaneLayout" />}
              />
            </TasksNavigationContext>
          </TasksModePromiseContext>
        </LayerProvider>
      </KitProvider>,
    )

    // The collapsed structure layout grows with its content, and the box around the tool scrolls it
    const toolScroller = screen.getByTestId('pane-layout').element().parentElement!
    expect(getComputedStyle(toolScroller).overflow).toBe('hidden')
  })
})
