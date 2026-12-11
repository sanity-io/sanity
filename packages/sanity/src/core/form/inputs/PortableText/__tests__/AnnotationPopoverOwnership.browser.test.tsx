import {
  defineArrayMember,
  defineField,
  defineType,
  type PortableTextBlock,
  type SanityDocument,
} from '@sanity/types'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestForm} from '../../../../../../test/browser/TestForm'
import {expectStable, testHelpers} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {type BlockAnnotationProps} from '../../../types/blockProps'

/*
 * The annotation popover lists the annotations under the caret. The editor's own `Annotation`
 * wrapper registers each one, so the popover does not depend on whether, when or how often a
 * custom annotation component calls `renderDefault`.
 */

/** Renders the annotated text without the default rendering. */
function PlainAnnotation(props: BlockAnnotationProps) {
  return <span data-testid="plain-annotation">{props.textElement}</span>
}

/** Renders the default only while its text is selected. */
function SelectedOnlyAnnotation(props: BlockAnnotationProps) {
  return (
    <span data-testid="selected-only-annotation">
      {props.selected ? props.renderDefault(props) : props.textElement}
    </span>
  )
}

function annotationType(name: string, component: (props: BlockAnnotationProps) => React.ReactNode) {
  return defineType({
    type: 'object',
    name,
    title: name === 'plainNote' ? 'Plain note' : 'Selected-only note',
    fields: [defineField({type: 'string', name: 'note', title: 'Note'})],
    components: {annotation: component},
  })
}

const SCHEMA_TYPES = [
  annotationType('plainNote', PlainAnnotation),
  annotationType('selectedOnlyNote', SelectedOnlyAnnotation),
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({
        type: 'array',
        name: 'body',
        title: 'Body',
        of: [
          defineArrayMember({
            type: 'block',
            marks: {annotations: [{type: 'plainNote'}, {type: 'selectedOnlyNote'}]},
          }),
        ],
      }),
    ],
  }),
]

const body: PortableTextBlock[] = [
  {
    _key: 'b1',
    _type: 'block',
    style: 'normal',
    markDefs: [
      {_key: 'p1', _type: 'plainNote', note: 'Plain one'},
      {_key: 's1', _type: 'selectedOnlyNote', note: 'Selected one'},
      {_key: 's2', _type: 'selectedOnlyNote', note: 'Selected two'},
    ],
    children: [
      {_key: 'c1', _type: 'span', text: 'Start ', marks: []},
      {_key: 'c2', _type: 'span', text: 'plain', marks: ['p1']},
      {_key: 'c3', _type: 'span', text: ', then ', marks: []},
      {_key: 'c4', _type: 'span', text: 'first', marks: ['s1']},
      {_key: 'c5', _type: 'span', text: ' and ', marks: []},
      {_key: 'c6', _type: 'span', text: 'second', marks: ['s2']},
      {_key: 'c7', _type: 'span', text: ' end.', marks: []},
    ],
  },
]

const document: SanityDocument = {
  _id: 'annotation-popover-ownership',
  _type: 'test',
  _createdAt: '2024-01-01T00:00:00.000Z',
  _updatedAt: '2024-01-01T00:00:00.000Z',
  _rev: '1',
  body,
}

function Harness() {
  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <TestForm document={document} />
    </TestWrapper>
  )
}

/**
 * Pointer `position` (relative to `element`'s box) at the center of the first occurrence of
 * `word` in its text, so a click lands on that word.
 */
function positionOfWord(element: Element, word: string): {x: number; y: number} {
  const walker = window.document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const index = node.textContent?.indexOf(word) ?? -1
    if (index === -1) continue
    const range = window.document.createRange()
    range.setStart(node, index)
    range.setEnd(node, index + word.length)
    const wordRect = range.getBoundingClientRect()
    const elementRect = element.getBoundingClientRect()
    return {
      x: wordRect.left - elementRect.left + wordRect.width / 2,
      y: wordRect.top - elementRect.top + wordRect.height / 2,
    }
  }
  throw new Error(`"${word}" not found in ${JSON.stringify(element.textContent)}`)
}

function visibleAnnotationPopover(): HTMLElement | undefined {
  return [
    ...window.document.querySelectorAll<HTMLElement>('[data-testid="annotation-toolbar-popover"]'),
  ].find((popover) => popover.checkVisibility())
}

/** The rows of the visible annotation popover, as their titles. */
function annotationPopoverRows(): string {
  const popover = visibleAnnotationPopover()
  if (!popover) return '<no popover>'
  return [...popover.querySelectorAll('[data-testid^="edit-annotation-button"]')]
    .map((button) => button.closest('[data-ui="Flex"]')?.textContent ?? '?')
    .join(' | ')
}

function markDefKeys(documentState: SanityDocument | undefined): string[] {
  const blocks = (documentState?.body ?? []) as PortableTextBlock[]
  return blocks.flatMap((block) =>
    Array.isArray(block.markDefs) ? block.markDefs.map((markDef) => markDef._key) : [],
  )
}

describe('Portable Text annotation popover', () => {
  it('lists, opens and removes an annotation whose custom component never renders the default', async () => {
    const {getFocusedPortableTextEditor, waitForPortableTextSelection, waitForDocumentState} =
      testHelpers()
    void render(<Harness />)
    const $pte = await getFocusedPortableTextEditor('field-body')
    await expect.element(page.getByTestId('plain-annotation')).toBeVisible()

    const clickWord = async (word: string) => {
      await userEvent.click($pte, {position: positionOfWord($pte.element(), word)})
      await waitForPortableTextSelection(
        (selection) =>
          selection.isCollapsed && (selection.anchorNode?.textContent ?? '').includes(word),
      )
    }

    await clickWord('plain')
    await expect.poll(() => annotationPopoverRows()).toBe('Plain note')

    await page.getByTestId('edit-annotation-button').click()
    const $dialog = page.getByTestId('popover-edit-dialog')
    await expect.element($dialog.getByLabelText('Note')).toHaveValue('Plain one')
    await userEvent.keyboard('{Escape}')
    await expect.element($dialog).not.toBeInTheDocument()

    await clickWord('plain')
    await expect.poll(() => annotationPopoverRows()).toBe('Plain note')
    await page.getByTestId('remove-annotation-button').click()
    await waitForDocumentState((state) => !markDefKeys(state).includes('p1'))
    await expect.element(page.getByTestId('plain-annotation')).not.toBeInTheDocument()
  })

  it('lists only the annotation under the caret when a custom component renders the default only while selected', async () => {
    const {getFocusedPortableTextEditor, waitForPortableTextSelection} = testHelpers()
    void render(<Harness />)
    const $pte = await getFocusedPortableTextEditor('field-body')
    await expect.element(page.getByTestId('selected-only-annotation').first()).toBeVisible()

    for (const word of ['first', 'second', 'first', 'second']) {
      await userEvent.click($pte, {position: positionOfWord($pte.element(), word)})
      await waitForPortableTextSelection(
        (selection) =>
          selection.isCollapsed && (selection.anchorNode?.textContent ?? '').includes(word),
      )
      await expect.poll(() => annotationPopoverRows()).toBe('Selected-only note')
      expect(await expectStable(() => annotationPopoverRows(), 5)).toBe('Selected-only note')
    }

    await page.getByTestId('edit-annotation-button').click()
    await expect
      .element(page.getByTestId('popover-edit-dialog').getByLabelText('Note'))
      .toHaveValue('Selected two')
  })
})
