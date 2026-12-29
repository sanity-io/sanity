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
import {createSelectionEndReferenceElement as createSelectionEndReferenceElementV2} from '../../../../../comments-v2/plugin/input/helpers'
import {createSelectionEndReferenceElement} from '../../helpers'
import {FloatingButtonPopover} from '../FloatingButtonPopover'

const SCHEMA_TYPES: [] = []
const LINES = Array.from({length: 30}, (_, index) => `Line ${index + 1}`)
const EDITOR_HEIGHT = 120
const TOOLBAR_HEIGHT = 40

const IMPLEMENTATIONS = [
  {name: 'comments', FloatingButtonPopover, createSelectionEndReferenceElement},
  {
    name: 'comments-v2',
    FloatingButtonPopover: FloatingButtonPopoverV2,
    createSelectionEndReferenceElement: createSelectionEndReferenceElementV2,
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
  implementation,
  lastLine,
}: {
  endsAtNextLineStart?: boolean
  firstLine: number
  implementation: Implementation
  lastLine: number
}) {
  const {FloatingButtonPopover: Popover, createSelectionEndReferenceElement: createReference} =
    implementation
  const [inputRoot, setInputRoot] = useState<HTMLDivElement | null>(null)
  const [scrollContainer, setScrollContainer] = useState<HTMLDivElement | null>(null)

  const referenceElement = useMemo(() => {
    if (!scrollContainer) return null
    const select = endsAtNextLineStart ? selectLinesUpToNextLineStart : selectLines
    return createReference(select(scrollContainer, firstLine, lastLine))
  }, [createReference, endsAtNextLineStart, firstLine, lastLine, scrollContainer])

  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <div style={{paddingTop: 200, paddingBottom: 200}}>
        <div ref={setInputRoot}>
          <div style={{height: TOOLBAR_HEIGHT}}>Toolbar</div>
          <div
            data-testid="editor-scroll-container"
            ref={setScrollContainer}
            style={{height: EDITOR_HEIGHT, overflowY: 'auto'}}
          >
            {LINES.map((line) => (
              <p key={line} style={{margin: 0, lineHeight: '20px'}}>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
      <BoundaryElementProvider element={inputRoot}>
        <AnimatePresence>
          {referenceElement && (
            <Popover
              boundaryElement={scrollContainer}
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
