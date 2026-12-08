import {DocumentsIcon} from '@sanity/icons/Documents'
import {JsonIcon} from '@sanity/icons/Json'
import {LayerProvider, ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {useState} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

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

const theme = buildTheme()

/** The text shown and read: the button also holds the other views' names, hidden, for its width */
function shownText(element: HTMLElement): string {
  const shown = element.cloneNode(true) as HTMLElement
  for (const hidden of shown.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
  return shown.textContent || ''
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
  labels?: string[]
}

function Harness({onChange, testId, views = VIEWS, labels}: HarnessProps) {
  const [view, setView] = useState<View>('json')
  return (
    <ThemeProvider theme={theme}>
      <LayerProvider>
        <ResultViewMenu
          onChange={(next) => {
            onChange(next)
            setView(next)
          }}
          labels={labels}
          testId={testId}
          value={view}
          views={views}
        />
      </LayerProvider>
    </ThemeProvider>
  )
}

async function openMenu() {
  fireEvent.click(screen.getByTestId('vision-result-view-button'))
  let menu: HTMLElement | undefined
  await waitFor(() => {
    menu = screen
      .getAllByTestId('vision-result-view-menu')
      .find((candidate) => !candidate.closest('[style*="display: none"]'))
    expect(menu).toBeTruthy()
  })
  return menu as HTMLElement
}

describe('ResultViewMenu', () => {
  afterEach(cleanup)

  it('names the shown view, and lists every view it is given, the shown one checked', async () => {
    render(<Harness onChange={vi.fn()} />)
    const button = screen.getByTestId('vision-result-view-button')
    expect(shownText(button)).toBe('JSON')
    expect(button.hasAttribute('aria-controls')).toBe(false)

    const menu = await openMenu()
    expect(button.getAttribute('aria-controls')).toBe(menu.id)
    expect(within(menu).getByRole('menu', {hidden: true})).toBeTruthy()
    const items = within(menu).getAllByRole('menuitemradio', {hidden: true})
    expect(items.map((item) => item.textContent)).toEqual(['JSON', 'Tree', 'Documents'])
    expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
    ])

    fireEvent.keyDown(menu, {key: 'Escape'})
    await waitFor(() => expect(button.hasAttribute('aria-controls')).toBe(false))
  })

  it('shows each view with its icon, in the menu and on the button', async () => {
    render(<Harness onChange={vi.fn()} />)
    const button = screen.getByTestId('vision-result-view-button')
    expect(iconNames(button)).toEqual(['json', 'chevron-down'])

    const items = within(await openMenu()).getAllByRole('menuitemradio', {hidden: true})
    expect(items.map((item) => iconNames(item)[0])).toEqual(['json', 'tree-view', 'documents'])

    fireEvent.click(items[2])
    await waitFor(() => expect(iconNames(button)).toEqual(['documents', 'chevron-down']))
  })

  it('switches to the view picked from the menu', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    fireEvent.click(within(await openMenu()).getByTestId('vision-result-view-documents'))
    expect(onChange).toHaveBeenCalledWith('documents')
    expect(shownText(screen.getByTestId('vision-result-view-button'))).toBe('Documents')
  })

  it('keeps room for every view name, hidden, so picking another view keeps its width', () => {
    render(<Harness onChange={vi.fn()} />)
    const button = screen.getByTestId('vision-result-view-button')
    const hidden = [...button.querySelectorAll('[aria-hidden="true"]')].map(
      (element) => element.textContent,
    )
    expect(hidden.filter(Boolean)).toEqual(['Tree', 'Documents'])
  })

  it('keeps room for the names of views offered only some of the time', () => {
    render(
      <Harness
        labels={VIEWS.map((view) => view.label)}
        onChange={vi.fn()}
        views={VIEWS.filter((view) => view.id !== 'documents')}
      />,
    )
    const button = screen.getByTestId('vision-result-view-button')
    expect(shownText(button)).toBe('JSON')
    const hidden = [...button.querySelectorAll('[aria-hidden="true"]')].map(
      (element) => element.textContent,
    )
    expect(hidden.filter(Boolean)).toEqual(['Tree', 'Documents'])
  })

  it('prefixes its test ids, so a second menu in another panel can be told apart', () => {
    render(<Harness onChange={vi.fn()} testId="vision-source-map-view" />)
    expect(shownText(screen.getByTestId('vision-source-map-view-button'))).toBe('JSON')
    expect(screen.queryByTestId('vision-result-view-button')).toBeNull()
  })
})
