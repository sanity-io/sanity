import {configure} from '@chromatic-com/vitest'
import {
  defineArrayMember,
  defineField,
  defineType,
  type Path,
  type SanityDocument,
} from '@sanity/types'
import {type ComponentProps} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestForm} from '../../../../../../../test/browser/TestForm'
import {expectStable, testHelpers} from '../../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {ArrayOfPrimitiveOptionsInput} from '../ArrayOfPrimitiveOptionsInput'

const DOCUMENT: SanityDocument = {
  _id: 'primitive-options-input',
  _type: 'test',
  _createdAt: '2024-01-01T00:00:00.000Z',
  _updatedAt: '2024-01-01T00:00:00.000Z',
  _rev: 'primitive-options-input-rev',
  categories: ['news'],
  sizes: ['small', 'large'],
}

function ArrayOfPrimitiveOptionsSchemaInput(
  props: ComponentProps<typeof ArrayOfPrimitiveOptionsInput>,
) {
  return <ArrayOfPrimitiveOptionsInput {...props} />
}

const SCHEMA = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({
        type: 'array',
        name: 'categories',
        title: 'Categories',
        of: [defineArrayMember({type: 'string'})],
        options: {
          list: [
            {title: 'News', value: 'news'},
            {title: 'Opinion', value: 'opinion'},
            {title: 'Reviews', value: 'reviews'},
          ],
        },
        components: {input: ArrayOfPrimitiveOptionsSchemaInput},
      }),
      defineField({
        type: 'array',
        name: 'sizes',
        title: 'Sizes',
        of: [defineArrayMember({type: 'string'})],
        options: {
          layout: 'grid',
          list: ['small', 'medium', 'large', 'extraLarge'],
        },
        components: {input: ArrayOfPrimitiveOptionsSchemaInput},
      }),
    ],
  }),
]

function ArrayOfPrimitiveOptionsInputHarness() {
  return (
    <TestWrapper schemaTypes={SCHEMA}>
      <TestForm document={DOCUMENT} />
    </TestWrapper>
  )
}

describe('array of primitive options input', () => {
  test('renders list and grid layouts and toggles an option', async () => {
    const {settleChromaticEndState, waitForDocumentState} = testHelpers()
    void render(<ArrayOfPrimitiveOptionsInputHarness />)

    const opinion = page.getByRole('checkbox', {name: 'Opinion'})
    await expect.element(opinion).not.toBeChecked()
    await expect.element(page.getByRole('checkbox', {name: 'Extra Large'})).toBeVisible()

    await opinion.click()
    await waitForDocumentState(
      (state) => JSON.stringify(state?.categories) === JSON.stringify(['news', 'opinion']),
    )

    await expect.element(opinion).toBeChecked()
    await expect.element(page.getByRole('checkbox', {name: 'News'})).toBeChecked()
    await settleChromaticEndState()
  })

  describe('focus path scrolling', () => {
    // The end state is the same DOM at a different scroll position.
    configure({disableAutoSnapshot: true})

    test('scrolls the options into view when the field is focused from outside the form', async () => {
      const {rerender} = await render(<FocusScrollHarness />)

      const field = page.getByTestId('field-categories')
      await expect.element(page.getByRole('checkbox', {name: 'Opinion'})).toBeInTheDocument()

      const scroller = page.getByTestId(SCROLLER_TESTID).element() as HTMLElement
      await expectStable(() => Math.round(scroller.scrollTop))
      expect(isWithin(field.element(), scroller)).toBe(false)

      // What the Presentation tool does when a value in the preview is clicked.
      await rerender(<FocusScrollHarness focusPath={['categories']} />)

      await expect.poll(() => field.element().contains(document.activeElement)).toBe(true)
      await expect.poll(() => isWithin(field.element(), scroller)).toBe(true)
    })
  })
})

const SCROLLER_TESTID = 'pane-scroller'

const PUSH_FIELD_BELOW_THE_FOLD_CSS = `
  [data-testid='field-categories'] {
    /* The studio's own margin reset (StyleX) outranks a plain selector */
    margin-top: 1200px !important;
    margin-bottom: 1200px !important;
  }
`

/**
 * The form is rendered in a scroll container of its own, standing in for the document pane's:
 * the mock studio the wrapper builds has no ancestor with a definite height, so nothing below
 * it can scroll.
 */
function FocusScrollHarness({focusPath}: {focusPath?: Path}) {
  return (
    <TestWrapper schemaTypes={SCHEMA}>
      <style>{PUSH_FIELD_BELOW_THE_FOLD_CSS}</style>
      <div data-testid={SCROLLER_TESTID} style={{height: 600, overflow: 'auto'}}>
        <TestForm document={DOCUMENT} focusPath={focusPath} />
      </div>
    </TestWrapper>
  )
}

/** Whether `target` is within the visible box of `container`, as the user sees it. */
function isWithin(target: Element, container: Element): boolean {
  const targetRect = target.getBoundingClientRect()
  const containerRect = container.getBoundingClientRect()
  return targetRect.top >= containerRect.top && targetRect.bottom <= containerRect.bottom
}
