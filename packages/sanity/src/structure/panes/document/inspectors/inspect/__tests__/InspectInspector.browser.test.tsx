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

import {testHelpers} from '../../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {ChangeIndicator} from '../../../../../../core/changeIndicators/ChangeIndicator'
import {ChangeConnectorRoot} from '../../../../../../core/changeIndicators/overlay/ChangeConnectorRoot'
import {type DocumentPaneContextValue} from '../../../DocumentPaneContext'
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

const DOCUMENT_PANE: Partial<DocumentPaneContextValue> = {
  displayed: BOOK,
  paneKey: 'test-pane',
  value: BOOK,
}

function InspectInspectorHarness() {
  return (
    <TestWrapper schemaTypes={[]}>
      <DocumentPaneContext value={DOCUMENT_PANE as DocumentPaneContextValue}>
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

const BOOK_WITH_TWO_REVIEWS = {
  ...BOOK,
  reviews: [...BOOK.reviews, {_key: 'review-2', _type: 'review', title: 'Would inspect again'}],
}

const CONNECTOR_ROOT_FRAME_STYLE = {position: 'relative'} as const
const FORM_AND_INSPECTOR_STYLE = {display: 'flex', gap: 48} as const
const FORM_STYLE = {width: 240}
const FORM_FIELD_STYLE = {height: 48, padding: 12}

/**
 * The inspector beside what the form reports to connectors for the book: its title field and the
 * row of its first review, as if the second were scrolled out of a virtualized list. An object or
 * an array field reports nothing of its own.
 */
function FieldLinksHarness(props: {onOpenPath: (path: Path) => void}) {
  const {onOpenPath} = props
  const documentPane: Partial<DocumentPaneContextValue> = {
    ...DOCUMENT_PANE,
    displayed: BOOK_WITH_TWO_REVIEWS,
    onFocus: onOpenPath,
    onPathOpen: onOpenPath,
    value: BOOK_WITH_TWO_REVIEWS,
  }

  return (
    <TestWrapper schemaTypes={BOOK_SCHEMA_TYPES}>
      <DocumentPaneContext value={documentPane as DocumentPaneContextValue}>
        <div style={CONNECTOR_ROOT_FRAME_STYLE}>
          <ChangeConnectorRoot
            data-testid="connector-root"
            isReviewChangesOpen={false}
            onOpenReviewChanges={NOOP}
            onSetFocus={NOOP}
            showConnectors
          >
            <div style={FORM_AND_INSPECTOR_STYLE}>
              <div style={FORM_STYLE}>
                <ChangeIndicator hasFocus={false} isChanged={false} path={['title']}>
                  <Card border style={FORM_FIELD_STYLE}>
                    Title field
                  </Card>
                </ChangeIndicator>
                <ChangeIndicator
                  hasFocus={false}
                  isChanged={false}
                  path={['reviews', {_key: 'review-1'}]}
                >
                  <Card border style={FORM_FIELD_STYLE}>
                    Review item
                  </Card>
                </ChangeIndicator>
              </div>
              <Card border style={FRAME_STYLE}>
                <InspectInspector documentId="book-1" documentType="book" onClose={NOOP} />
              </Card>
            </div>
          </ChangeConnectorRoot>
        </div>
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

/** The bar the connector draws along the left of the line it joins, relative to the root */
function connectorBar(): {top: number; left: number; height: number} | null {
  const bar = document.querySelector('[data-testid="change-connectors-overlay"] rect')
  if (!bar) return null
  return {
    top: Number(bar.getAttribute('y')),
    left: Number(bar.getAttribute('x')),
    height: Number(bar.getAttribute('height')),
  }
}

/** Where a leaf is relative to the root, as the connector bar should be */
function placeOf(leaf: HTMLElement): {top: number; left: number; height: number} {
  const root = document.querySelector('[data-testid="connector-root"]')!.getBoundingClientRect()
  const rect = leaf.getBoundingClientRect()
  return {top: rect.top - root.top, left: rect.left - root.left, height: rect.height}
}

function expectBarAlong(leaf: HTMLElement) {
  return expect
    .poll(() => {
      const bar = connectorBar()
      const place = placeOf(leaf)
      return (
        bar !== null &&
        Math.abs(bar.top - place.top) < 1 &&
        Math.abs(bar.left - place.left) < 1 &&
        Math.abs(bar.height - place.height) < 1
      )
    })
    .toBe(true)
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

  it('join the hovered line of a form field to the field with a connector', async () => {
    await render(<FieldLinksHarness onOpenPath={NOOP} />)
    await expect.element(page.getByRole('tab', {name: 'Parsed'})).toBeVisible()
    await document.fonts.ready

    expect(connectorBar()).toBeNull()

    await hoverLine('title')
    await expectBarAlong(leafOf(line('title')))

    await hoverLine('_id')
    await expect.poll(connectorBar).toBeNull()

    // The form has no row for the second review, and the first review's row is not its field
    await hoverLine('title')
    await expectBarAlong(leafOf(line('title')))
    await hoverLine('1')
    await expect.poll(connectorBar).toBeNull()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(connectorBar()).toBeNull()

    // An expanded line's bar runs along its whole value, and follows it when it collapses
    await hoverLine('0')
    const reviewLeaf = leafOf(line('0'))
    await expectBarAlong(reviewLeaf)
    expect(reviewLeaf.getBoundingClientRect().height).toBeGreaterThan(
      line('0').getBoundingClientRect().height * 2,
    )
    await takeSnapshot('connector to the hovered array item line')

    // The toggle is the caret the line starts with
    await clickCaret('0')
    await expect.poll(() => reviewLeaf.getAttribute('aria-expanded')).toBe('false')
    await expectBarAlong(reviewLeaf)
    expect(reviewLeaf.getBoundingClientRect().height).toBeCloseTo(
      line('0').getBoundingClientRect().height,
      0,
    )

    await clickCaret('0')
    await expect.poll(() => reviewLeaf.getAttribute('aria-expanded')).toBe('true')
  })
})
