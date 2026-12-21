import {
  defineArrayMember,
  defineField,
  defineType,
  type SanityDocument,
  type SchemaTypeDefinition,
} from '@sanity/types'
import {act, render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, type Mock, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useStudioPreference} from '../../../../core/store/preferences/useStudioPreference'
import {useDocumentEditor} from '../../../hooks/useDocumentEditor'
import {documentEditorUsEnglishLocaleBundle} from '../../../i18n'
import {InspectInspector} from '../InspectInspector'

vi.mock('../../../../core/store/preferences/useStudioPreference', () => ({
  useStudioPreference: vi.fn(),
}))
vi.mock('../../../hooks/useDocumentEditor', () => ({
  useDocumentEditor: vi.fn(),
}))

const mockUseStudioPreference = useStudioPreference as Mock
const mockUseDocumentEditor = useDocumentEditor as Mock

const value = {_id: 'doc', _type: 'author', name: 'Current name'}

async function renderInspector({
  displayed = value,
  schemaTypes = [],
  storedViewMode = 'parsed',
}: {
  displayed?: Partial<SanityDocument> | null
  schemaTypes?: SchemaTypeDefinition[]
  storedViewMode?: string
} = {}) {
  const wrapper = await createTestProvider({
    config: {schema: {types: schemaTypes}},
    resources: [documentEditorUsEnglishLocaleBundle],
  })
  const onClose = vi.fn()
  const onFocus = vi.fn()
  const onPathOpen = vi.fn()
  const setViewMode = vi.fn()
  mockUseStudioPreference.mockReturnValue({
    value: storedViewMode,
    status: 'success',
    set: setViewMode,
  })
  mockUseDocumentEditor.mockReturnValue({
    displayed,
    onFocus,
    onPathOpen,
    paneKey: 'test-pane',
    value,
  })

  render(<InspectInspector documentId="doc" documentType="author" onClose={onClose} />, {wrapper})

  return {onClose, onFocus, onPathOpen, setViewMode}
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

const BOOK_SCHEMA_TYPES = [
  defineType({
    name: 'review',
    type: 'object',
    fields: [defineField({name: 'title', type: 'string'})],
  }),
  defineType({
    name: 'book',
    type: 'document',
    fields: [
      defineField({name: 'title', type: 'string'}),
      defineField({name: 'publicationYear', type: 'number'}),
      defineField({name: 'reviews', type: 'array', of: [defineArrayMember({type: 'review'})]}),
    ],
  }),
]

/** The name in a line's key, which the tree renders before the `:` */
const nameOf = (lineElement: HTMLElement) =>
  lineElement.querySelector<HTMLElement>(':scope > .json-inspector__key > span:first-child')!

/** The line of the `title` inside the first review, as `line('title')` finds the book's */
function reviewTitleLine(): HTMLElement {
  const found = document
    .getElementById('leaf-.root.reviews.0.title')
    ?.querySelector<HTMLElement>(':scope > .json-inspector__line')
  if (!found) throw new Error('No line for the review title')
  return found
}

describe('InspectInspector field links', () => {
  test('open the field of a name in the form, without expanding or collapsing its line', async () => {
    const {onFocus, onPathOpen} = await renderInspector({
      displayed: book,
      schemaTypes: BOOK_SCHEMA_TYPES,
    })

    // Which lines are expanded is kept between renders, and so between tests
    const reviewsLeaf = line('reviews').closest('[aria-expanded]')
    const reviewsExpanded = reviewsLeaf?.getAttribute('aria-expanded')
    await userEvent.click(nameOf(line('reviews')))
    expect(onPathOpen).toHaveBeenLastCalledWith(['reviews'])
    expect(onFocus).toHaveBeenLastCalledWith(['reviews'])
    expect(reviewsLeaf).toHaveAttribute('aria-expanded', reviewsExpanded)

    await userEvent.click(nameOf(line('title')))
    expect(onPathOpen).toHaveBeenLastCalledWith(['title'])
    expect(onFocus).toHaveBeenLastCalledWith(['title'])

    await userEvent.click(nameOf(line('0')))
    expect(onPathOpen).toHaveBeenLastCalledWith(['reviews', {_key: 'review-1'}])

    await userEvent.click(nameOf(reviewTitleLine()))
    expect(onPathOpen).toHaveBeenLastCalledWith(['reviews', {_key: 'review-1'}, 'title'])
    expect(onFocus).toHaveBeenLastCalledWith(['reviews', {_key: 'review-1'}, 'title'])
  })

  test('still expand and collapse a line from the rest of it, like its toggle', async () => {
    const {onPathOpen} = await renderInspector({displayed: book, schemaTypes: BOOK_SCHEMA_TYPES})

    const reviewsLeaf = line('reviews').closest('[aria-expanded]')
    const reviewsExpanded = reviewsLeaf?.getAttribute('aria-expanded')
    await userEvent.click(line('reviews'))
    expect(reviewsLeaf).not.toHaveAttribute('aria-expanded', reviewsExpanded)
    await userEvent.click(line('reviews'))
    expect(reviewsLeaf).toHaveAttribute('aria-expanded', reviewsExpanded)
    expect(onPathOpen).not.toHaveBeenCalled()
  })

  test('leave the names of what the form has no field for as they are', async () => {
    const {onPathOpen} = await renderInspector({
      displayed: {...book, legacy: {note: 'A field the schema no longer has'}},
      schemaTypes: BOOK_SCHEMA_TYPES,
    })

    await userEvent.click(nameOf(line('_id')))
    await userEvent.click(nameOf(line('_key')))
    expect(onPathOpen).not.toHaveBeenCalled()
    expect(line('_id').querySelector('[data-inspect-field-path]')).toBeNull()
    expect(line('title').querySelector('[data-inspect-field-path]')).not.toBeNull()

    // Clicking such a name still expands or collapses its line
    const legacyLeaf = line('legacy').closest('[aria-expanded]')
    const legacyExpanded = legacyLeaf?.getAttribute('aria-expanded')
    await userEvent.click(nameOf(line('legacy')))
    expect(legacyLeaf).not.toHaveAttribute('aria-expanded', legacyExpanded)
    expect(onPathOpen).not.toHaveBeenCalled()
  })

  test('copy a value from the Copy button on the line of a form field', async () => {
    const writeText = vi.fn((_text: string) => Promise.resolve())
    const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true})
    try {
      const {onPathOpen} = await renderInspector({
        displayed: book,
        schemaTypes: BOOK_SCHEMA_TYPES,
      })

      await userEvent.click(copyButton(line('reviews')))
      expect(writeText).toHaveBeenLastCalledWith(JSON.stringify(book.reviews, null, 2))
      expect(onPathOpen).not.toHaveBeenCalled()
    } finally {
      if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard)
      else Reflect.deleteProperty(navigator, 'clipboard')
    }
  })
})
