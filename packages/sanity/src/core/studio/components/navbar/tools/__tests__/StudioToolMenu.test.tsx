import {render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {type Tool} from '../../../../../config/types'
import {StudioToolMenu} from '../StudioToolMenu'

// The menus themselves need the router; this covers which tools reach them
vi.mock('../ToolCollapseMenu', () => ({
  ToolCollapseMenu: ({tools}: {tools: Tool[]}) => (
    <span data-testid="tools">{tools.map((tool) => tool.name).join(',')}</span>
  ),
}))
vi.mock('../ToolVerticalMenu', () => ({
  ToolVerticalMenu: ({tools}: {tools: Tool[]}) => (
    <span data-testid="tools">{tools.map((tool) => tool.name).join(',')}</span>
  ),
}))

const tools: Tool[] = [
  {name: 'structure', title: 'Structure', component: () => null},
  {name: 'vision', title: 'Vision', component: () => null},
  {name: 'schedules', title: 'Schedules', component: () => null},
]

const noop = () => undefined

function Menu({
  context = 'topbar',
  menuTools = tools,
}: {
  context?: 'topbar' | 'sidebar'
  menuTools?: Tool[]
}) {
  return (
    <StudioToolMenu
      activeToolName="structure"
      closeSidebar={noop}
      context={context}
      isSidebarOpen={false}
      tools={menuTools}
      renderDefault={() => <span />}
    />
  )
}

describe('StudioToolMenu', () => {
  it('lists every tool without suspending', () => {
    // No Suspense boundary: a suspended render would throw here
    render(<Menu />)

    expect(screen.getByTestId('tools').textContent).toBe('structure,vision,schedules')
  })

  it('renders the sidebar menu from the same list', () => {
    render(<Menu context="sidebar" />)

    expect(screen.getByTestId('tools').textContent).toBe('structure,vision,schedules')
  })

  it('renders nothing for a single tool', () => {
    render(<Menu menuTools={tools.slice(0, 1)} />)

    expect(screen.queryByTestId('tools')).not.toBeInTheDocument()
  })
})
