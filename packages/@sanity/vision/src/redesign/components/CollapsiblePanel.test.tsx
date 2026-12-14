import {cleanup, fireEvent, render, screen} from '@testing-library/react'
import {useState} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {VisionTestProvider} from '../../../test/TestProvider'
import {CollapsiblePanel, type CollapsiblePanelTab} from './CollapsiblePanel'

vi.mock('sanity', () => ({
  useColorSchemeValue: () => 'light',
  defineLocalesResources: (_namespace: string, resources: unknown) => resources,
}))
vi.mock('sanity/i18n', () => ({
  defineLocaleResourceBundle: (bundle: unknown) => bundle,
  useTranslation: () => ({t: (key: string) => key}),
}))

// Astryx reads the color scheme and reduced motion preferences
vi.stubGlobal(
  'matchMedia',
  vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
)

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)

const TABS: CollapsiblePanelTab[] = [
  {id: 'response', label: 'Response', content: <div data-testid="response-content" />},
  {id: 'history', label: 'History', content: <div data-testid="history-content" />},
]

function Harness() {
  const [activeTabId, setActiveTabId] = useState('response')
  const [collapsed, setCollapsed] = useState(false)
  return (
    <VisionTestProvider>
      <CollapsiblePanel
        activeTabId={activeTabId}
        collapsed={collapsed}
        id="vision-response"
        onTabChange={setActiveTabId}
        onToggle={() => setCollapsed((value) => !value)}
        tabs={TABS}
      />
    </VisionTestProvider>
  )
}

afterEach(() => cleanup())

describe('CollapsiblePanel', () => {
  it('tells assistive technology whether the panel is expanded, and which panel it controls', () => {
    render(<Harness />)
    const toggle = screen.getByTestId('vision-response-panel-toggle')
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(toggle.getAttribute('aria-controls')).toBe('vision-response-response-panel')
    expect(toggle.getAttribute('aria-label')).toBe('vision.panel.collapse')

    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.getAttribute('aria-controls')).toBe('vision-response-response-panel')
    expect(toggle.getAttribute('aria-label')).toBe('vision.panel.expand')
    expect(screen.queryByTestId('response-content')).toBeNull()
  })

  it('keeps the same chevron in both states, so it can turn instead of being swapped', () => {
    render(<Harness />)
    const toggle = screen.getByTestId('vision-response-panel-toggle')
    const chevron = toggle.querySelector('svg')
    expect(chevron).not.toBeNull()
    fireEvent.click(toggle)
    expect(toggle.querySelector('svg')).toBe(chevron)
  })

  it('shows no tab as selected while collapsed, and keeps the open one as the tab stop', () => {
    render(<Harness />)
    const tab = (name: string) => screen.getByRole('tab', {name})
    expect(tab('Response').getAttribute('aria-selected')).toBe('true')
    expect(tab('Response').tabIndex).toBe(0)
    expect(tab('History').tabIndex).toBe(-1)

    fireEvent.click(screen.getByTestId('vision-response-panel-toggle'))
    for (const name of ['Response', 'History']) {
      expect(tab(name).getAttribute('aria-selected')).toBe('false')
      expect(tab(name).hasAttribute('data-selected')).toBe(false)
      // The panel it controls is collapsed away, but still there
      const panelId = tab(name).getAttribute('aria-controls')
      expect(panelId).toBe(`vision-response-${name.toLowerCase()}-panel`)
      expect(document.getElementById(panelId!)?.hasAttribute('hidden')).toBe(true)
    }
    expect(tab('Response').tabIndex).toBe(0)
    expect(tab('History').tabIndex).toBe(-1)
  })

  it('gives every tab a panel it names, and renders the content of the open tab only', () => {
    render(<Harness />)
    for (const name of ['Response', 'History']) {
      const tab = screen.getByRole('tab', {name})
      const panel = document.getElementById(tab.getAttribute('aria-controls')!)
      expect(panel?.getAttribute('role')).toBe('tabpanel')
      expect(panel?.getAttribute('aria-labelledby')).toBe(tab.id)
    }
    expect(screen.getByTestId('response-content')).toBeTruthy()
    expect(screen.queryByTestId('history-content')).toBeNull()

    fireEvent.click(screen.getByRole('tab', {name: 'History'}))
    expect(screen.getByTestId('history-content')).toBeTruthy()
    expect(screen.queryByTestId('response-content')).toBeNull()
    const response = screen.getByRole('tab', {name: 'Response'})
    expect(document.getElementById(response.getAttribute('aria-controls')!)?.hidden).toBe(true)
  })

  it('expands again on the picked tab when a tab is picked while collapsed', () => {
    render(<Harness />)
    fireEvent.click(screen.getByTestId('vision-response-panel-toggle'))
    fireEvent.click(screen.getByRole('tab', {name: 'History'}))
    const toggle = screen.getByTestId('vision-response-panel-toggle')
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByTestId('history-content')).toBeTruthy()
    expect(screen.getByRole('tab', {name: 'History'}).getAttribute('aria-selected')).toBe('true')
  })
})

describe('CollapsiblePanel layout', () => {
  // The body's `display: flex` comes from the panel's own StyleX rule, not from the redesign's
  // stylesheet, so the panel's scroll container, and a graph filling it, get their height whichever
  // stylesheet loads last. jsdom resolves the StyleX rules and no CSS module, so this asserts the
  // StyleX rule alone.
  it('stacks the toolbar over the scroll container through its own display rule', () => {
    render(<Harness />)
    const panel = screen.getByTestId('response-content').closest('[role="tabpanel"]')
    expect(panel).not.toBeNull()
    expect(getComputedStyle(panel!).display).toBe('flex')
  })
})
