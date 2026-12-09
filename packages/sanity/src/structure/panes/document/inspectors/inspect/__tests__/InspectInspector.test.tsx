import {type SanityDocument} from '@sanity/types'
import {act, render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, type Mock, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useStructureToolSetting} from '../../../../../useStructureToolSetting'
import {useDocumentPane} from '../../../useDocumentPane'
import {InspectInspector} from '../InspectInspector'

vi.mock('../../../../../useStructureToolSetting', () => ({
  useStructureToolSetting: vi.fn(),
}))
vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

const mockUseStructureToolSetting = useStructureToolSetting as Mock<typeof useStructureToolSetting>
const mockUseDocumentPane = useDocumentPane as Mock

const value = {_id: 'doc', _type: 'author', name: 'Current name'}

async function renderInspector({
  displayed = value,
  storedViewMode = 'parsed',
}: {
  displayed?: Partial<SanityDocument> | null
  storedViewMode?: string
} = {}) {
  const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
  const onClose = vi.fn()
  const setViewMode = vi.fn()
  mockUseStructureToolSetting.mockReturnValue([storedViewMode, setViewMode])
  mockUseDocumentPane.mockReturnValue({displayed, paneKey: 'test-pane', value})

  render(<InspectInspector documentId="doc" documentType="author" onClose={onClose} />, {wrapper})

  return {onClose, setViewMode}
}

function findTab(name: 'Parsed' | 'Raw JSON') {
  return screen.findByRole('tab', {name})
}

describe('InspectInspector', () => {
  test('shows the stored view mode', async () => {
    await renderInspector({storedViewMode: 'raw'})

    expect(await findTab('Raw JSON')).toHaveAttribute('aria-selected', 'true')
    expect(await findTab('Parsed')).toHaveAttribute('aria-selected', 'false')
  })

  test('falls back to the parsed view for an unknown stored view mode', async () => {
    await renderInspector({storedViewMode: 'not-a-view-mode'})

    expect(await findTab('Parsed')).toHaveAttribute('aria-selected', 'true')
    expect(await findTab('Raw JSON')).toHaveAttribute('aria-selected', 'false')
  })

  test('stores the view mode picked in the tabs', async () => {
    const {setViewMode} = await renderInspector()

    await userEvent.click(await findTab('Raw JSON'))

    expect(setViewMode).toHaveBeenCalledWith('raw')
  })

  test('shows the displayed document, such as a revision, rather than the current value', async () => {
    await renderInspector({
      displayed: {_id: 'doc', _type: 'author', name: 'Revision name'},
      storedViewMode: 'raw',
    })

    const tabPanel = await screen.findByRole('tabpanel')
    expect(tabPanel).toHaveTextContent('"name": "Revision name"')
    expect(tabPanel).not.toHaveTextContent('Current name')
  })

  test('shows the current value when no document is displayed', async () => {
    await renderInspector({displayed: null, storedViewMode: 'raw'})

    expect(await screen.findByRole('tabpanel')).toHaveTextContent('"name": "Current name"')
  })

  test('closes from the button in its header', async () => {
    const {onClose} = await renderInspector()

    await userEvent.click(await screen.findByRole('button', {name: 'Close inspector'}))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

const book = {
  _id: 'book-1',
  _type: 'book',
  title: 'The inspector demo',
  publicationYear: 2026,
  reviews: [{_key: 'review-1', _type: 'review', title: 'A great read'}],
}

/** The line of a property: its key, its value or summary, and its Copy button */
function line(key: string): HTMLElement {
  const found = [...document.querySelectorAll<HTMLElement>('.json-inspector__line')].find(
    (element) => element.querySelector('.json-inspector__key')?.textContent?.startsWith(`${key}:`),
  )
  if (!found) throw new Error(`No line for ${key}`)
  return found
}

const copyButton = (lineElement: HTMLElement) =>
  within(lineElement).getByRole('button', {name: /^(Copy value|Copied)$/})
const shownIcon = (element: HTMLElement) =>
  element.querySelector('[data-sanity-icon]')?.getAttribute('data-sanity-icon')

describe('InspectInspector copy buttons', () => {
  const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  const writeText = vi.fn((_text: string) => Promise.resolve())

  beforeEach(() => {
    writeText.mockClear()
    writeText.mockImplementation(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true})
  })

  afterEach(() => {
    if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard)
    else Reflect.deleteProperty(navigator, 'clipboard')
  })

  test('copy a primitive from the button after its value, text as it is', async () => {
    await renderInspector({displayed: book})

    const title = line('title')
    expect(copyButton(title).closest('.json-inspector__value')).not.toBeNull()

    await userEvent.click(copyButton(title))
    expect(writeText).toHaveBeenLastCalledWith('The inspector demo')

    await userEvent.click(copyButton(line('publicationYear')))
    expect(writeText).toHaveBeenLastCalledWith('2026')
  })

  test('copy an object or array as indented JSON, without collapsing its line', async () => {
    await renderInspector({displayed: book})

    const reviews = line('reviews')
    const leaf = reviews.closest('[aria-expanded]')
    expect(leaf).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(copyButton(reviews))
    expect(writeText).toHaveBeenLastCalledWith(JSON.stringify(book.reviews, null, 2))
    expect(leaf).toHaveAttribute('aria-expanded', 'true')
  })

  test('copy the whole document from the root line', async () => {
    await renderInspector({displayed: book})

    const root = document.querySelector<HTMLElement>('.json-inspector__leaf_root > label')
    expect(root).not.toBeNull()

    await userEvent.click(within(root!).getByRole('button', {name: 'Copy document'}))
    expect(writeText).toHaveBeenLastCalledWith(JSON.stringify(book, null, 2))
  })

  test('show a checkmark after a copy, and a toast instead when the copy failed', async () => {
    await renderInspector({displayed: book})

    await userEvent.click(copyButton(line('title')))
    await waitFor(() => expect(shownIcon(copyButton(line('title')))).toBe('checkmark'))
    expect(copyButton(line('title'))).toHaveAccessibleName('Copied')

    writeText.mockImplementation(() => Promise.reject(new Error('Not allowed')))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    await userEvent.click(copyButton(line('publicationYear')))
    expect(await screen.findByText('Failed to copy value')).toBeInTheDocument()
    warn.mockRestore()
    expect(shownIcon(copyButton(line('publicationYear')))).toBe('copy')
  })

  test('mount the tooltip of a button only once the button is hovered or focused', async () => {
    await renderInspector({displayed: book})

    expect(screen.queryByText('Copy value')).toBeNull()

    await userEvent.hover(copyButton(line('title')))
    const yearButton = copyButton(line('publicationYear'))
    act(() => yearButton.focus())

    expect(await screen.findAllByText('Copy value')).toHaveLength(2)
  })
})
