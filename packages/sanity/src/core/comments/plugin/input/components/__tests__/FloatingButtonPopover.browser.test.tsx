import {configure} from '@chromatic-com/vitest'
import {BoundaryElementProvider} from '@sanity/ui'
import noop from 'lodash-es/noop.js'
import {AnimatePresence} from 'motion/react'
import {useMemo, useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {FloatingButtonPopover as FloatingButtonPopoverV2} from '../../../../../comments-v2/plugin/input/components/FloatingButtonPopover'
import {
  createSelectionEndReferenceElement as createSelectionEndReferenceElementV2,
  getCurrentSelectionRange as getCurrentSelectionRangeV2,
  getSelectionBoundaries as getSelectionBoundariesV2,
} from '../../../../../comments-v2/plugin/input/helpers'
import {
  createSelectionEndReferenceElement,
  getCurrentSelectionRange,
  getSelectionBoundaries,
} from '../../helpers'
import {FloatingButtonPopover} from '../FloatingButtonPopover'

const SCHEMA_TYPES: [] = []
const LINES = Array.from({length: 30}, (_, index) => `Line ${index + 1}`)
const EDITOR_HEIGHT = 120
const TOOLBAR_HEIGHT = 40
const PANE_HEIGHT = 200

const IMPLEMENTATIONS = [
  {
    name: 'comments',
    FloatingButtonPopover,
    createSelectionEndReferenceElement,
    getCurrentSelectionRange,
    getSelectionBoundaries,
  },
  {
    name: 'comments-v2',
    FloatingButtonPopover: FloatingButtonPopoverV2,
    createSelectionEndReferenceElement: createSelectionEndReferenceElementV2,
    getCurrentSelectionRange: getCurrentSelectionRangeV2,
    getSelectionBoundaries: getSelectionBoundariesV2,
  },
]

type Implementation = (typeof IMPLEMENTATIONS)[number]

function selectLines(container: HTMLElement, firstLine: number, lastLine: number): Range {
  const lineElements = Array.from(container.querySelectorAll('p'))
  const range = document.createRange()
  range.setStartBefore(lineElements[firstLine])
  range.setEndAfter(lineElements[lastLine].firstChild as Text)
  return range
}

function selectLinesUpToNextLineStart(
  container: HTMLElement,
  firstLine: number,
  lastLine: number,
): Range {
  const range = selectLines(container, firstLine, lastLine)
  const nextLine = container.querySelectorAll('p')[lastLine + 1]
  range.setEnd(nextLine.firstChild as Text, 0)
  return range
}

function ScrollableEditorHarness({
  endsAtNextLineStart = false,
  firstLine,
  growsWithContent = false,
  implementation,
  lastLine,
}: {
  endsAtNextLineStart?: boolean
  firstLine: number
  growsWithContent?: boolean
  implementation: Implementation
  lastLine: number
}) {
  const {
    FloatingButtonPopover: Popover,
    createSelectionEndReferenceElement: createReference,
    getSelectionBoundaries: getBoundaries,
  } = implementation
  const [inputRoot, setInputRoot] = useState<HTMLDivElement | null>(null)
  const [scrollContainer, setScrollContainer] = useState<HTMLDivElement | null>(null)

  const range = useMemo(() => {
    if (!scrollContainer) return null
    const select = endsAtNextLineStart ? selectLinesUpToNextLineStart : selectLines
    return select(scrollContainer, firstLine, lastLine)
  }, [endsAtNextLineStart, firstLine, lastLine, scrollContainer])
  const referenceElement = useMemo(
    () => (range ? createReference(range) : null),
    [createReference, range],
  )
  const boundaries = useMemo(() => (range ? getBoundaries(range) : null), [getBoundaries, range])

  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <div style={{paddingTop: 200, paddingBottom: 200}}>
        <div
          data-testid="outer-scroll-pane"
          style={growsWithContent ? {height: PANE_HEIGHT, overflowY: 'auto'} : undefined}
        >
          <div ref={setInputRoot}>
            <div style={{height: TOOLBAR_HEIGHT}}>Toolbar</div>
            <div
              data-testid="editor-scroll-container"
              ref={setScrollContainer}
              style={{height: growsWithContent ? undefined : EDITOR_HEIGHT, overflowY: 'auto'}}
            >
              <div contentEditable suppressContentEditableWarning>
                {LINES.map((line) => (
                  <p key={line} style={{margin: 0, lineHeight: '20px'}}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <BoundaryElementProvider element={inputRoot}>
        <AnimatePresence>
          {referenceElement && (
            <Popover
              boundaries={boundaries}
              disabled={false}
              onClick={noop}
              onClickOutside={noop}
              referenceElement={referenceElement}
            />
          )}
        </AnimatePresence>
      </BoundaryElementProvider>
    </TestWrapper>
  )
}

async function scrollEditorTo(scrollTop: number): Promise<void> {
  const scrollContainer = page.getByTestId('editor-scroll-container').element()
  scrollContainer.scrollTop = scrollTop
  await expect.poll(() => scrollContainer.scrollTop).toBe(scrollTop)
}

function getEffectiveOpacity(element: Element | null): number {
  if (!element) return 1
  return Number(getComputedStyle(element).opacity) * getEffectiveOpacity(element.parentElement)
}

function isWithin(inner: DOMRect, outer: DOMRect): boolean {
  return (
    inner.top >= outer.top &&
    inner.bottom <= outer.bottom &&
    inner.left >= outer.left &&
    inner.right <= outer.right
  )
}

describe.each(IMPLEMENTATIONS)(
  '$name FloatingButtonPopover in a scrollable editor',
  (implementation) => {
    configure({disableAutoSnapshot: true})

    test('hides the button while the end of a select-all is scrolled out below the editor', async () => {
      await render(
        <ScrollableEditorHarness
          firstLine={0}
          implementation={implementation}
          lastLine={LINES.length - 1}
        />,
      )
      const button = page.getByTestId('inline-comment-button')

      await expect.element(button).toBeInTheDocument()
      await expect.element(button).not.toBeVisible()
    })

    test('shows the button inside the editor once the end of the selection is scrolled into view', async () => {
      await render(
        <ScrollableEditorHarness
          firstLine={0}
          implementation={implementation}
          lastLine={LINES.length - 1}
        />,
      )
      const scrollContainer = page.getByTestId('editor-scroll-container').element()

      await scrollEditorTo(scrollContainer.scrollHeight - scrollContainer.clientHeight)

      const button = page.getByTestId('inline-comment-button')
      await expect.element(button).toBeVisible()
      await expect.poll(() => getEffectiveOpacity(button.element())).toBe(1)
      await expect
        .poll(() =>
          isWithin(
            button.element().getBoundingClientRect(),
            scrollContainer.getBoundingClientRect(),
          ),
        )
        .toBe(true)
    })

    test('hides the button when the end of the selection is scrolled out above the editor', async () => {
      await render(
        <ScrollableEditorHarness firstLine={0} implementation={implementation} lastLine={2} />,
      )
      const button = page.getByTestId('inline-comment-button')
      await expect.element(button).toBeVisible()

      await scrollEditorTo(300)

      await expect.element(button).not.toBeVisible()
    })

    test('hides the button while the end of the selection is scrolled just behind the toolbar', async () => {
      await render(
        <ScrollableEditorHarness firstLine={0} implementation={implementation} lastLine={2} />,
      )
      const button = page.getByTestId('inline-comment-button')
      await expect.element(button).toBeVisible()

      await scrollEditorTo(TOOLBAR_HEIGHT * 2)

      await expect.element(button).not.toBeVisible()
    })

    test('hides the button when the document pane scrolls a grown editor selection out of view', async () => {
      await render(
        <ScrollableEditorHarness
          firstLine={0}
          growsWithContent
          implementation={implementation}
          lastLine={2}
        />,
      )
      const button = page.getByTestId('inline-comment-button')
      await expect.element(button).toBeVisible()

      const pane = page.getByTestId('outer-scroll-pane').element()
      pane.scrollTop = PANE_HEIGHT
      await expect.poll(() => pane.scrollTop).toBe(PANE_HEIGHT)

      await expect.element(button).not.toBeVisible()
    })

    test('anchors the button to the last selected line when the selection ends at the start of the next line', async () => {
      await render(
        <ScrollableEditorHarness
          endsAtNextLineStart
          firstLine={0}
          implementation={implementation}
          lastLine={1}
        />,
      )
      const button = page.getByTestId('inline-comment-button')
      await expect.element(button).toBeVisible()
      const nextLine = page
        .getByTestId('editor-scroll-container')
        .element()
        .querySelectorAll('p')[2]

      await expect
        .poll(
          () =>
            button.element().getBoundingClientRect().top < nextLine.getBoundingClientRect().bottom,
        )
        .toBe(true)
    })
  },
)

function ReplaceableTextHarness() {
  return (
    <div contentEditable suppressContentEditableWarning style={{padding: 40}}>
      <span data-testid="replaceable-span">hello world</span>
      <p data-testid="second-line">second line</p>
    </div>
  )
}

function splitWithPresenceLabel(span: HTMLElement): {before: Text; after: Text} {
  const before = document.createTextNode('hello wo')
  const after = document.createTextNode('rld')
  const label = document.createElement('span')
  label.contentEditable = 'false'
  label.style.position = 'absolute'
  label.textContent = 'Another editor'
  span.replaceChildren(before, label, after)
  return {before, after}
}

function selectBetween(
  startNode: Node,
  startOffset: number,
  endNode: Node,
  endOffset: number,
): void {
  const range = document.createRange()
  range.setStart(startNode, startOffset)
  range.setEnd(endNode, endOffset)
  window.getSelection()?.removeAllRanges()
  window.getSelection()?.addRange(range)
}

function selectText(span: HTMLElement, start: number, end: number): void {
  const range = document.createRange()
  range.setStart(span.firstChild as Text, start)
  range.setEnd(span.firstChild as Text, end)
  window.getSelection()?.removeAllRanges()
  window.getSelection()?.addRange(range)
}

function selectWorld(span: HTMLElement): void {
  selectText(span, 6, 11)
}

describe.each(IMPLEMENTATIONS)('$name selection end reference element', (implementation) => {
  configure({disableAutoSnapshot: true})

  test('keeps measuring the selection after the editor replaces the selected text node', async () => {
    await render(<ReplaceableTextHarness />)
    const span = page.getByTestId('replaceable-span').element() as HTMLElement
    selectWorld(span)
    const range = implementation.getCurrentSelectionRange()
    expect(range).not.toBeNull()
    const reference = implementation.createSelectionEndReferenceElement(range as Range)
    const {left, top, width} = reference.getBoundingClientRect()

    span.firstChild?.replaceWith(document.createTextNode('hello world'))
    selectWorld(span)

    const remeasured = reference.getBoundingClientRect()
    expect(remeasured.width).toBeCloseTo(width, 0)
    expect(remeasured.left).toBeCloseTo(left, 0)
    expect(remeasured.top).toBeCloseTo(top, 0)
  })

  test('stays on the stored selection while a newer selection waits to be picked up', async () => {
    await render(<ReplaceableTextHarness />)
    const span = page.getByTestId('replaceable-span').element() as HTMLElement
    selectWorld(span)
    const range = implementation.getCurrentSelectionRange()
    expect(range).not.toBeNull()
    const reference = implementation.createSelectionEndReferenceElement(range as Range)
    const {left, width} = reference.getBoundingClientRect()

    selectText(span, 0, 5)

    const remeasured = reference.getBoundingClientRect()
    expect(remeasured.width).toBeCloseTo(width, 0)
    expect(remeasured.left).toBeCloseTo(left, 0)
  })

  test('keeps measuring the selection when a presence label is rendered inside it', async () => {
    await render(<ReplaceableTextHarness />)
    const span = page.getByTestId('replaceable-span').element() as HTMLElement
    selectWorld(span)
    const range = implementation.getCurrentSelectionRange()
    expect(range).not.toBeNull()
    const reference = implementation.createSelectionEndReferenceElement(range as Range)
    const {right, top} = reference.getBoundingClientRect()

    const {before, after} = splitWithPresenceLabel(span)
    selectBetween(before, 6, after, 3)

    const remeasured = reference.getBoundingClientRect()
    expect(remeasured.right).toBeCloseTo(right, 0)
    expect(remeasured.top).toBeCloseTo(top, 0)
  })

  test('ignores a collapsed caret when the stored selection has no text', async () => {
    await render(<ReplaceableTextHarness />)
    const span = page.getByTestId('replaceable-span').element() as HTMLElement
    const secondLine = page.getByTestId('second-line').element()
    selectBetween(span.firstChild as Text, 11, secondLine.firstChild as Text, 0)
    const range = implementation.getCurrentSelectionRange()
    expect(range?.toString()).toBe('')
    const reference = implementation.createSelectionEndReferenceElement(range as Range)
    const {left, top} = reference.getBoundingClientRect()

    selectBetween(span.firstChild as Text, 2, span.firstChild as Text, 2)

    const remeasured = reference.getBoundingClientRect()
    expect(remeasured.left).toBeCloseTo(left, 0)
    expect(remeasured.top).toBeCloseTo(top, 0)
  })

  test('keeps measuring a selection on element offsets after the editor replaces its text', async () => {
    await render(<ReplaceableTextHarness />)
    const span = page.getByTestId('replaceable-span').element() as HTMLElement
    selectBetween(span, 0, span, 1)
    const range = implementation.getCurrentSelectionRange()
    expect(range).not.toBeNull()
    const reference = implementation.createSelectionEndReferenceElement(range as Range)
    const {right, top, width} = reference.getBoundingClientRect()
    expect(width).toBeGreaterThan(0)

    span.firstChild?.replaceWith(document.createTextNode('hello world'))
    selectBetween(span, 0, span, 1)

    const remeasured = reference.getBoundingClientRect()
    expect(remeasured.right).toBeCloseTo(right, 0)
    expect(remeasured.top).toBeCloseTo(top, 0)
  })
})
