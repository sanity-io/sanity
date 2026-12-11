import {
  defineArrayMember,
  defineField,
  defineType,
  type PortableTextBlock,
  type SanityDocument,
} from '@sanity/types'
import {isValidElement} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestForm} from '../../../../../../test/browser/TestForm'
import {expectStable, testHelpers} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {
  type BlockAnnotationProps,
  type BlockDecoratorProps,
  type BlockListItemProps,
  type BlockProps,
  type BlockStyleProps,
  type PortableTextPluginsProps,
} from '../../../types/blockProps'

/*
 * The custom components below follow the documented `props.renderDefault(props)` pattern. The
 * package's Vitest configs run the React Compiler over test files too, so these components are
 * memoized exactly as they are in a studio with `reactCompiler` enabled: the compiler caches the
 * `renderDefault(props)` call and skips it on renders where `props` is unchanged.
 */

type RenderDefaultKind =
  | 'annotation'
  | 'block'
  | 'decorator'
  | 'inlineBlock'
  | 'listItem'
  | 'plugins'
  | 'style'
  | 'textBlock'

const capturedProps = new Map<RenderDefaultKind, {renderDefault: (props: never) => unknown}>()

function FootnoteAnnotation(props: BlockAnnotationProps) {
  capturedProps.set('annotation', props)
  return (
    <span data-testid="footnote-annotation">
      {props.renderDefault(props)}
      <sup>[n]</sup>
    </span>
  )
}

function CustomBlockObject(props: BlockProps) {
  capturedProps.set('block', props)
  return <div data-testid="custom-block-object">{props.renderDefault(props)}</div>
}

function CustomInlineObject(props: BlockProps) {
  capturedProps.set('inlineBlock', props)
  return <span data-testid="custom-inline-object">{props.renderDefault(props)}</span>
}

function CustomTextBlock(props: BlockProps) {
  capturedProps.set('textBlock', props)
  return <div data-testid="custom-text-block">{props.renderDefault(props)}</div>
}

function CustomDecorator(props: BlockDecoratorProps) {
  capturedProps.set('decorator', props)
  return <span data-testid="custom-decorator">{props.renderDefault(props)}</span>
}

function CustomStyle(props: BlockStyleProps) {
  capturedProps.set('style', props)
  return <div data-testid="custom-style">{props.renderDefault(props)}</div>
}

function CustomListItem(props: BlockListItemProps) {
  capturedProps.set('listItem', props)
  return <div data-testid="custom-list-item">{props.renderDefault(props)}</div>
}

function CustomPlugins(props: PortableTextPluginsProps) {
  capturedProps.set('plugins', props)
  return props.renderDefault(props)
}

const SCHEMA_TYPES = [
  defineType({
    type: 'object',
    name: 'footnote',
    title: 'Footnote',
    fields: [defineField({type: 'string', name: 'note', title: 'Note'})],
    components: {annotation: FootnoteAnnotation},
  }),
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({
        type: 'array',
        name: 'body',
        title: 'Body',
        components: {portableText: {plugins: CustomPlugins}},
        of: [
          defineArrayMember({
            type: 'block',
            components: {block: CustomTextBlock},
            styles: [{title: 'Normal', value: 'normal', component: CustomStyle}],
            lists: [{title: 'Bullet', value: 'bullet', component: CustomListItem}],
            marks: {
              decorators: [{title: 'Strong', value: 'strong', component: CustomDecorator}],
              annotations: [{type: 'footnote'}],
            },
            of: [
              defineArrayMember({
                type: 'object',
                name: 'inlineThing',
                title: 'Inline thing',
                fields: [defineField({type: 'string', name: 'label'})],
                components: {inlineBlock: CustomInlineObject},
              }),
            ],
          }),
          defineArrayMember({
            type: 'object',
            name: 'blockThing',
            title: 'Block thing',
            fields: [defineField({type: 'string', name: 'label'})],
            components: {block: CustomBlockObject},
          }),
        ],
      }),
    ],
  }),
]

const footnote = (key: string) => ({_key: key, _type: 'footnote', note: `Note ${key}`})

const body: PortableTextBlock[] = [
  {
    _key: 'b1',
    _type: 'block',
    style: 'normal',
    markDefs: [footnote('fn1'), footnote('fn2'), footnote('fn3')],
    children: [
      {_key: 's1', _type: 'span', text: 'Alpha ', marks: []},
      {_key: 's2', _type: 'span', text: 'one', marks: ['fn1']},
      {_key: 's3', _type: 'span', text: ', beta ', marks: []},
      {_key: 's4', _type: 'span', text: 'two', marks: ['fn2']},
      {_key: 's5', _type: 'span', text: ', gamma ', marks: []},
      {_key: 's6', _type: 'span', text: 'three', marks: ['fn3']},
      {_key: 's7', _type: 'span', text: ' and ', marks: []},
      {_key: 's8', _type: 'span', text: 'bold', marks: ['strong']},
      {_key: 's9', _type: 'span', text: ' ', marks: []},
      {_key: 'i1', _type: 'inlineThing', label: 'Inline'},
      {_key: 's10', _type: 'span', text: ' end.', marks: []},
    ],
  },
  {
    _key: 'b2',
    _type: 'block',
    style: 'normal',
    listItem: 'bullet',
    level: 1,
    markDefs: [],
    children: [{_key: 's11', _type: 'span', text: 'A list item', marks: []}],
  },
  {_key: 'o1', _type: 'blockThing', label: 'Block'},
]

const document: SanityDocument = {
  _id: 'render-default-test',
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

describe('Portable Text custom components that call `renderDefault(props)`', () => {
  it('lists only the annotation under the caret when a compiled custom annotation renders the default', async () => {
    const {getFocusedPortableTextEditor, waitForPortableTextSelection} = testHelpers()
    void render(<Harness />)
    const $pte = await getFocusedPortableTextEditor('field-body')
    await expect.element(page.getByTestId('footnote-annotation').first()).toBeVisible()

    for (const word of ['one', 'two', 'three', 'one', 'three', 'two', 'one']) {
      const anchor = $pte.element()
      await userEvent.click($pte, {position: positionOfWord(anchor, word)})
      await waitForPortableTextSelection(
        (selection) =>
          selection.isCollapsed && (selection.anchorNode?.textContent ?? '').includes(word),
      )
      await expect.poll(() => visibleAnnotationPopover()).toBeTruthy()
      // Stale registrations show up as extra rows that never go away, so require the row list
      // to settle on exactly one entry rather than pass on a single matching frame.
      await expect.poll(() => annotationPopoverRows()).toBe('Footnote')
      expect(await expectStable(() => annotationPopoverRows(), 5)).toBe('Footnote')
    }

    // The single row still acts on the annotation under the caret.
    await page.getByTestId('edit-annotation-button').click()
    await expect.element(page.getByTestId('popover-edit-dialog')).toBeVisible()
    await expect
      .element(page.getByTestId('popover-edit-dialog').getByLabelText('Note'))
      .toHaveValue('Note fn1')
  })

  it('hands every Portable Text custom component a `renderDefault` that runs no hooks of its own', async () => {
    capturedProps.clear()
    const {getFocusedPortableTextEditor} = testHelpers()
    void render(<Harness />)
    await getFocusedPortableTextEditor('field-body')

    const kinds: RenderDefaultKind[] = [
      'annotation',
      'block',
      'decorator',
      'inlineBlock',
      'listItem',
      'plugins',
      'style',
      'textBlock',
    ]
    await expect.poll(() => kinds.filter((kind) => !capturedProps.has(kind))).toEqual([])

    // A compiled component may call `renderDefault` on one render and reuse the cached element
    // on the next, so `renderDefault` must not call hooks: here it runs outside any render, where
    // a hook call throws.
    for (const kind of kinds) {
      const props = capturedProps.get(kind)!
      let element: unknown
      expect(() => {
        element = props.renderDefault(props as never)
      }, kind).not.toThrow()
      expect(isValidElement(element), kind).toBe(true)
    }
  })
})
