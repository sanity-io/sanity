import {defineField, defineType, type SanityDocument} from '@sanity/types'
import {type ComponentProps} from 'react'
import {DocumentDivergencesContext, type DocumentDivergencesContextValue} from 'sanity/_singletons'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestForm} from '../../../../../../test/browser/TestForm'
import {testHelpers} from '../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {enabledDivergences} from '../../__tests__/enabledDivergences'

const DOCUMENT: SanityDocument = {
  _id: 'fieldset-collapse',
  _type: 'test',
  _createdAt: '2024-01-01T00:00:00.000Z',
  _updatedAt: '2024-01-01T00:00:00.000Z',
  _rev: 'fieldset-collapse-rev',
  info: {_type: 'object', title: 'Hello'},
}

const SCHEMA = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fieldsets: [
      {
        name: 'meta',
        title: 'Group label',
        options: {collapsible: true, collapsed: false},
      },
    ],
    fields: [
      defineField({
        name: 'info',
        title: 'Collapsible object',
        type: 'object',
        fieldset: 'meta',
        options: {collapsible: true, collapsed: false},
        fields: [defineField({name: 'title', type: 'string', title: 'Title'})],
      }),
    ],
  }),
]

function Harness() {
  return (
    <TestWrapper schemaTypes={SCHEMA}>
      <TestForm document={DOCUMENT} />
    </TestWrapper>
  )
}

function intersects(a: DOMRect, b: DOMRect): boolean {
  return (
    a.left < b.right - 0.5 &&
    a.right > b.left + 0.5 &&
    a.top < b.bottom - 0.5 &&
    a.bottom > b.top + 0.5
  )
}

function legendRows() {
  return Array.from(document.querySelectorAll('legend button')).map((button) => {
    const glyph = button.querySelector('path')?.getBoundingClientRect()
    const label = Array.from(button.querySelectorAll('[data-ui="Text"]')).find(
      (element) => !element.querySelector('svg'),
    )
    return {
      label: label?.textContent ?? '',
      glyph,
      labelBox: label?.getBoundingClientRect(),
    }
  })
}

describe('collapsible object inside a fieldset', () => {
  test('renders legible chevrons without overlapping field labels', async () => {
    const {settleChromaticEndState} = testHelpers()
    void render(<Harness />)

    await expect.element(page.getByRole('button', {name: 'Group label'})).toBeVisible()
    await expect.element(page.getByRole('button', {name: 'Collapsible object'})).toBeVisible()
    await settleChromaticEndState()

    const rows = legendRows()
    const group = rows.find((row) => row.label === 'Group label')
    const object = rows.find((row) => row.label === 'Collapsible object')

    expect(group?.glyph, 'group chevron').toBeTruthy()
    expect(group?.labelBox, 'group label').toBeTruthy()
    expect(object?.glyph, 'object chevron').toBeTruthy()
    expect(object?.labelBox, 'object label').toBeTruthy()
    if (!group?.glyph || !group.labelBox || !object?.glyph || !object.labelBox) return

    expect(intersects(group.glyph, group.labelBox)).toBe(false)
    expect(intersects(object.glyph, object.labelBox)).toBe(false)
    expect(intersects(object.glyph, group.labelBox)).toBe(false)

    // The icon's viewBox is padded, so it only stays legible at the icon size.
    // At the label's 1em the painted triangle collapses to a few pixels.
    expect(
      Math.max(group.glyph.width, group.glyph.height),
      'group chevron painted size',
    ).toBeGreaterThan(5)
    expect(
      Math.max(object.glyph.width, object.glyph.height),
      'object chevron painted size',
    ).toBeGreaterThan(5)
  })
})

const NESTED_SCHEMA = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({
        name: 'columns',
        title: 'Columns',
        type: 'object',
        options: {columns: 2},
        fields: [
          defineField({name: 'first', type: 'string', title: 'First'}),
          defineField({name: 'second', type: 'string', title: 'Second'}),
        ],
      }),
      defineField({
        name: 'outer',
        title: 'Outer',
        type: 'object',
        fields: [
          defineField({
            name: 'inner',
            title: 'Inner',
            type: 'object',
            fields: [defineField({name: 'title', type: 'string', title: 'Title'})],
          }),
        ],
      }),
    ],
  }),
]

const DIVERGENCES_DISABLED: DocumentDivergencesContextValue = {enabled: false, sessionId: null}
const NO_DIVERGENCES: DocumentDivergencesContextValue = {
  ...enabledDivergences,
  state: {
    ...enabledDivergences.state,
    allDivergences: [],
    divergences: [],
    divergencesByNode: {},
  },
}

interface NestedHarnessProps {
  variantsEnabled?: boolean
  divergences?: DocumentDivergencesContextValue
  baseVariantDocument?: ComponentProps<typeof TestForm>['baseVariantDocument']
}

function NestedHarness({
  variantsEnabled = false,
  divergences = DIVERGENCES_DISABLED,
  baseVariantDocument,
}: NestedHarnessProps) {
  return (
    <TestWrapper schemaTypes={NESTED_SCHEMA} betaFeatures={{variants: {enabled: variantsEnabled}}}>
      <DocumentDivergencesContext.Provider value={divergences}>
        <TestForm document={DOCUMENT} baseVariantDocument={baseVariantDocument} />
      </DocumentDivergencesContext.Provider>
    </TestWrapper>
  )
}

function fieldRect(inputId: string): DOMRect {
  return page.getByTestId(`field-${inputId}`).element().getBoundingClientRect()
}

/** The distances from a field to the edge of the object it is nested in, and between columns. */
async function measureNestedSpacing() {
  await expect.element(page.getByTestId('field-outer.inner.title')).toBeVisible()
  const inputLeft = (inputId: string) =>
    document.getElementById(inputId)?.getBoundingClientRect().left ?? Number.NaN
  return {
    column: inputLeft('columns.first') - fieldRect('columns').left,
    columnGap: inputLeft('columns.second') - fieldRect('columns.first').right,
    inner: fieldRect('outer.inner').left - fieldRect('outer').left,
    innerField: inputLeft('outer.inner.title') - fieldRect('outer.inner').left,
  }
}

describe('fields nested in objects', () => {
  test.each<[string, NestedHarnessProps]>([
    ['the gutter is off', {}],
    ['variants are enabled', {variantsEnabled: true}],
    ['divergences are enabled', {divergences: NO_DIVERGENCES}],
  ])('keep the small inset when %s and there are no marks', async (_, props) => {
    void render(<NestedHarness {...props} />)

    // 1px border and 12px padding, then the 20px column gap
    expect(await measureNestedSpacing()).toEqual({
      column: 13,
      columnGap: 20,
      inner: 13,
      innerField: 13,
    })
  })

  test.each<[string, NestedHarnessProps]>([
    ['compares with a base variant', {variantsEnabled: true, baseVariantDocument: DOCUMENT}],
    ['has divergences', {divergences: enabledDivergences}],
  ])('make room for the marks when the form %s', async (_, props) => {
    void render(<NestedHarness {...props} />)

    // The 20px gutter and its 12px gap on top
    expect(await measureNestedSpacing()).toEqual({
      column: 45,
      columnGap: 52,
      inner: 45,
      innerField: 45,
    })
  })
})
