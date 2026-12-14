import {DocumentsIcon} from '@sanity/icons/Documents'
import {JsonIcon} from '@sanity/icons/Json'
import {act, cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {useState} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {VisionTestProvider} from '../../../../test/TestProvider'
import {TreeViewIcon} from '../viewIcons'
import {type ResultViewOption, ResultViewMenu} from './ResultViewMenu'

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

function shownText(element: HTMLElement): string {
  return element.textContent || ''
}

type View = 'json' | 'tree' | 'documents'

const VIEWS: ResultViewOption<View>[] = [
  {id: 'json', label: 'JSON', icon: JsonIcon},
  {id: 'tree', label: 'Tree', icon: TreeViewIcon},
  {id: 'documents', label: 'Documents', icon: DocumentsIcon},
]

/** The `data-sanity-icon` of each icon in an element, in document order */
function iconNames(element: Element): (string | null)[] {
  return [...element.querySelectorAll('svg[data-sanity-icon]')].map((svg) =>
    svg.getAttribute('data-sanity-icon'),
  )
}

interface HarnessProps {
  onChange: (view: View) => void
  testId?: string
  views?: ResultViewOption<View>[]
}

function Harness({onChange, testId, views = VIEWS}: HarnessProps) {
  const [view, setView] = useState<View>('json')
  return (
    <VisionTestProvider>
      <ResultViewMenu
        onChange={(next) => {
          onChange(next)
          setView(next)
        }}
        testId={testId}
        value={view}
        views={views}
      />
    </VisionTestProvider>
  )
}

async function openMenu() {
  const button = screen.getByTestId('vision-result-view-button')
  await act(async () => {
    button.focus()
    fireEvent.pointerDown(button)
    fireEvent.click(button)
    await new Promise((resolve) => setTimeout(resolve, 50))
  })
  return screen.getByRole('menu')
}

describe('ResultViewMenu', () => {
  afterEach(cleanup)

  it('names the shown view, and lists every view it is given, the shown one checked', async () => {
    render(<Harness onChange={vi.fn()} />)
    const button = screen.getByTestId('vision-result-view-button')
    expect(shownText(button)).toBe('JSON')
    expect(button.getAttribute('aria-expanded')).toBe('false')

    const menu = await openMenu()
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-controls')).toBe(menu.id)
    const items = within(menu).getAllByRole('menuitemradio')
    expect(items.map((item) => item.textContent)).toEqual(['JSON', 'Tree', 'Documents'])
    expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
    ])

    await act(async () => {
      fireEvent.keyDown(items[0], {key: 'Escape'})
      await new Promise((resolve) => setTimeout(resolve, 250))
    })
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('shows each view with its icon, in the menu and on the button', async () => {
    render(<Harness onChange={vi.fn()} />)
    const button = screen.getByTestId('vision-result-view-button')
    expect(iconNames(button)).toEqual(['json', 'chevron-down'])

    const items = within(await openMenu()).getAllByRole('menuitemradio')
    expect(items.map((item) => iconNames(item)[0])).toEqual(['json', 'tree-view', 'documents'])

    await act(async () => {
      fireEvent.click(items[2])
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    await waitFor(() => expect(iconNames(button)).toEqual(['documents', 'chevron-down']))
  })

  it('switches to the view picked from the menu', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    await openMenu()
    await act(async () => {
      fireEvent.click(screen.getByTestId('vision-result-view-documents'))
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(onChange).toHaveBeenCalledWith('documents')
    expect(shownText(screen.getByTestId('vision-result-view-button'))).toBe('Documents')
  })

  it('holds only the shown view name, so the button sizes to it', () => {
    render(<Harness onChange={vi.fn()} />)
    const button = screen.getByTestId('vision-result-view-button')
    expect(button.querySelectorAll('[aria-hidden="true"]:not(svg)')).toHaveLength(0)
    expect(button.textContent).toBe('JSON')
  })

  it('prefixes its test ids, so a second menu in another panel can be told apart', () => {
    render(<Harness onChange={vi.fn()} testId="vision-source-map-view" />)
    expect(shownText(screen.getByTestId('vision-source-map-view-button'))).toBe('JSON')
    expect(screen.queryByTestId('vision-result-view-button')).toBeNull()
  })
})
