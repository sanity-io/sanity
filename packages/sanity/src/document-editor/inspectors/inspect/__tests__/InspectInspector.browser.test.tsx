import {configure, takeSnapshot} from '@chromatic-com/vitest'
import {
  defineArrayMember,
  defineField,
  defineType,
  type Path,
  type SanityDocument,
} from '@sanity/types'
import {Card} from '@sanity/ui'
import {DocumentPaneContext} from 'sanity/_singletons'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {testHelpers} from '../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {type DocumentEditorContextValue} from '../../../hooks/useDocumentEditor'
import {InspectInspector} from '../InspectInspector'
import {codeLineHeightVar} from '../InspectLineLabel.css'

// The states worth a snapshot are taken mid-test, the end state is not
configure({disableAutoSnapshot: true})

const {mockClipboard} = testHelpers()

const NOOP = () => undefined
const FRAME_STYLE = {width: 420, height: 560}

const BOOK = {
  _id: 'drafts.book-1',
  _type: 'book',
  _rev: 'rev-1',
  _createdAt: '2025-01-02T12:00:00Z',
  _updatedAt: '2025-01-03T08:30:00Z',
  title: 'The inspector demo',
  publicationYear: 2026,
  reviews: [{_key: 'review-1', _type: 'review', title: 'A great read'}],
} satisfies Partial<SanityDocument>

const DOCUMENT_PANE: Partial<DocumentEditorContextValue> = {
  displayed: BOOK,
  paneKey: 'test-pane',
  value: BOOK,
}

function InspectInspectorHarness() {
  return (
    <TestWrapper schemaTypes={[]}>
      <DocumentPaneContext value={DOCUMENT_PANE as DocumentEditorContextValue}>
        <Card border style={FRAME_STYLE}>
          <InspectInspector documentId="book-1" documentType="book" onClose={NOOP} />
        </Card>
      </DocumentPaneContext>
    </TestWrapper>
  )
}

/** The line of a property: its key, its value or summary, and its Copy button */
function line(key: string): HTMLElement {
  const found = [...document.querySelectorAll<HTMLElement>('.json-inspector__line')].find(
    (element) => element.querySelector('.json-inspector__key')?.textContent?.startsWith(`${key}:`),
  )
  if (!found) throw new Error(`No line for ${key}`)
  return found
}

function copyButtonOf(lineElement: HTMLElement): HTMLButtonElement {
  const button = lineElement.querySelector<HTMLButtonElement>('[data-testid="inspect-copy-value"]')
  if (!button) throw new Error('No Copy button on the line')
  return button
}

const opacityOf = (lineElement: HTMLElement) =>
  getComputedStyle(copyButtonOf(lineElement).parentElement!).opacity

const shownIcon = (button: HTMLElement) =>
  button.querySelector('[data-sanity-icon]')?.getAttribute('data-sanity-icon')

/** Hovers a part of the line away from its Copy button, so the button's tooltip stays closed */
async function hoverLine(key: string) {
  const lineElement = line(key)
  const keyElement = lineElement.querySelector<HTMLElement>(':scope > .json-inspector__key')!
  // An object's or array's key has `display: contents` and no box of its own
  const target =
    keyElement.getClientRects().length > 0
      ? keyElement
      : lineElement.querySelector<HTMLElement>(':scope > .json-inspector__value')!
  await page.elementLocator(target).hover()
}

async function renderHarness() {
  await render(<InspectInspectorHarness />)
  await expect.element(page.getByRole('tab', {name: 'Parsed'})).toBeVisible()
  await expect
    .poll(() => document.querySelectorAll('[data-testid="inspect-copy-value"]').length)
    .toBeGreaterThan(0)
  await document.fonts.ready
}

describe('InspectInspector copy buttons', () => {
  let clipboard: {restore: () => void} | undefined
  afterEach(() => clipboard?.restore())

  it('show only on the hovered line, after a value or at the end of an object or array', async () => {
    await renderHarness()

    expect(opacityOf(line('title'))).toBe('0')
    expect(opacityOf(line('reviews'))).toBe('0')

    await hoverLine('title')
    await expect.poll(() => opacityOf(line('title'))).toBe('1')
    expect(opacityOf(line('publicationYear'))).toBe('0')
    expect(opacityOf(line('reviews'))).toBe('0')

    await hoverLine('reviews')
    await expect.poll(() => opacityOf(line('reviews'))).toBe('1')
    await expect.poll(() => opacityOf(line('title'))).toBe('0')

    const reviews = line('reviews')
    const summary = reviews.querySelector<HTMLElement>(':scope > .json-inspector__value')!
    expect(copyButtonOf(reviews).getBoundingClientRect().left).toBeGreaterThanOrEqual(
      summary.getBoundingClientRect().right,
    )

    // The buttons take the line's height whether shown or not, so lines keep their height
    const codeLineHeight = parseFloat(
      getComputedStyle(copyButtonOf(reviews)).getPropertyValue(codeLineHeightVar),
    )
    for (const key of ['title', 'publicationYear', 'reviews']) {
      expect(line(key).getBoundingClientRect().height).toBeCloseTo(codeLineHeight, 0)
    }

    await takeSnapshot('copy button on the hovered array line')
  })

  it('copy the value of their line: text as it is, objects and arrays as indented JSON', async () => {
    clipboard = mockClipboard()
    await renderHarness()

    await hoverLine('title')
    await page.elementLocator(copyButtonOf(line('title'))).click()
    await expect.poll(() => navigator.clipboard.readText()).toBe('The inspector demo')
    await expect.poll(() => shownIcon(copyButtonOf(line('title')))).toBe('checkmark')

    await hoverLine('reviews')
    await page.elementLocator(copyButtonOf(line('reviews'))).click()
    await expect
      .poll(() => navigator.clipboard.readText())
      .toBe(JSON.stringify(BOOK.reviews, null, 2))
    // Clicking the button does not collapse the line it sits on
    expect(line('reviews').closest('[aria-expanded]')?.getAttribute('aria-expanded')).toBe('true')
  })

  it('copy the whole document from the root line, whose key takes no room', async () => {
    clipboard = mockClipboard()
    await renderHarness()

    const root = line('root')
    const key = root.querySelector<HTMLElement>(':scope > .json-inspector__key')!
    // The key's text, `root` and the `:` after it, takes no room
    const keyTextWidths = [...key.childNodes]
      .filter((node) => !node.contains(copyButtonOf(root)))
      .map((node) => {
        const range = document.createRange()
        range.selectNode(node)
        return range.getBoundingClientRect().width
      })
    expect(keyTextWidths).toEqual([0, 0])
    expect(opacityOf(root)).toBe('0')

    await hoverLine('root')
    await expect.poll(() => opacityOf(root)).toBe('1')
    const summary = root.querySelector<HTMLElement>(':scope > .json-inspector__value')!
    expect(copyButtonOf(root).getBoundingClientRect().left).toBeGreaterThanOrEqual(
      summary.getBoundingClientRect().right,
    )
    const codeLineHeight = parseFloat(
      getComputedStyle(copyButtonOf(root)).getPropertyValue(codeLineHeightVar),
    )
    expect(root.getBoundingClientRect().height).toBeCloseTo(codeLineHeight, 0)
    expect(copyButtonOf(root).getAttribute('aria-label')).toBe('Copy document')

    await page.elementLocator(copyButtonOf(root)).click()
    await expect.poll(() => navigator.clipboard.readText()).toBe(JSON.stringify(BOOK, null, 2))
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

/** The inspector with the book's schema, so the names of its form fields are links */
function FieldLinksHarness(props: {onOpenPath: (path: Path) => void}) {
  const {onOpenPath} = props
  const documentPane: Partial<DocumentEditorContextValue> = {
    ...DOCUMENT_PANE,
    onFocus: onOpenPath,
    onPathOpen: onOpenPath,
  }

  return (
    <TestWrapper schemaTypes={BOOK_SCHEMA_TYPES}>
      <DocumentPaneContext value={documentPane as DocumentEditorContextValue}>
        <Card border style={FRAME_STYLE}>
          <InspectInspector documentId="book-1" documentType="book" onClose={NOOP} />
        </Card>
      </DocumentPaneContext>
    </TestWrapper>
  )
}

const nameOf = (lineElement: HTMLElement) =>
  lineElement.querySelector<HTMLElement>(':scope > .json-inspector__key > span:first-child')!

const leafOf = (lineElement: HTMLElement) => lineElement.parentElement!

/** Clicks the caret an object's or array's line starts with, which expands or collapses it */
async function clickCaret(key: string) {
  const lineElement = line(key)
  const {left, top} = lineElement.getBoundingClientRect()
  // The caret is the line's `::before`, so a click on it targets the line itself
  expect(document.elementFromPoint(left + 4, top + 8)).toBe(lineElement)
  await page.elementLocator(lineElement).click({position: {x: 4, y: 8}})
}

describe('InspectInspector field links', () => {
  it('show the names of form fields as links, and open the field of the one clicked', async () => {
    const onOpenPath = vi.fn()
    await render(<FieldLinksHarness onOpenPath={onOpenPath} />)
    await expect.element(page.getByRole('tab', {name: 'Parsed'})).toBeVisible()
    await document.fonts.ready

    expect(getComputedStyle(nameOf(line('title'))).cursor).toBe('pointer')
    expect(getComputedStyle(nameOf(line('reviews'))).cursor).toBe('pointer')
    expect(getComputedStyle(nameOf(line('_id'))).cursor).not.toBe('pointer')

    await page.elementLocator(nameOf(line('title'))).hover()
    await expect
      .poll(() => getComputedStyle(nameOf(line('title'))).textDecorationLine)
      .toBe('underline')

    await page.elementLocator(nameOf(line('reviews'))).click()
    expect(onOpenPath).toHaveBeenLastCalledWith(['reviews'])
    expect(leafOf(line('reviews')).getAttribute('aria-expanded')).toBe('true')
  })

  it('leave expanding and collapsing a line to its caret', async () => {
    const onOpenPath = vi.fn()
    await render(<FieldLinksHarness onOpenPath={onOpenPath} />)
    await expect.element(page.getByRole('tab', {name: 'Parsed'})).toBeVisible()
    await document.fonts.ready

    const reviewsLeaf = leafOf(line('reviews'))
    await clickCaret('reviews')
    await expect.poll(() => reviewsLeaf.getAttribute('aria-expanded')).toBe('false')
    await clickCaret('reviews')
    await expect.poll(() => reviewsLeaf.getAttribute('aria-expanded')).toBe('true')
    expect(onOpenPath).not.toHaveBeenCalled()
  })
})
