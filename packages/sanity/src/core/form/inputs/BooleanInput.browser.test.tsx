import {defineField, defineType} from '@sanity/types'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestForm} from '../../../../test/browser/TestForm'
import {TestWrapper} from '../../../../test/browser/TestWrapper'

const SCHEMA = [
  defineType({
    type: 'document',
    name: 'test',
    title: 'Test',
    fields: [
      defineField({type: 'boolean', name: 'unsetSwitch', title: 'Unset switch'}),
      defineField({type: 'boolean', name: 'offSwitch', title: 'Off switch'}),
      defineField({type: 'boolean', name: 'onSwitch', title: 'On switch'}),
    ],
  }),
]

const THUMB_WIDTH = 7

/**
 * Where the thumb of a switch sits: the x offset of the `::before` of the switch root. The browser
 * leaves a percentage in the computed `translate`, so it is resolved against the thumb's width,
 * for the two forms the switch uses: `50%` and `calc(-175% + 25px)`.
 */
function thumbOffset(inputId: string): number {
  const root = document
    .querySelector<HTMLInputElement>(`input[id="${inputId}"]`)!
    .closest('[data-ui="Switch"]')!
  const translate = getComputedStyle(root, '::before').translate
  const calc = /^calc\((-?[\d.]+)% \+ (-?[\d.]+)px\)$/.exec(translate)
  if (calc) return (Number(calc[1]) / 100) * THUMB_WIDTH + Number(calc[2])
  const percent = /^(-?[\d.]+)%$/.exec(translate)
  if (percent) return (Number(percent[1]) / 100) * THUMB_WIDTH
  throw new Error(`Unexpected translate: ${translate}`)
}

describe('BooleanInput', () => {
  test('draws the thumb of a switch halfway for an unset value, at the start for false and at the end for true', async () => {
    void render(
      <TestWrapper schemaTypes={SCHEMA}>
        <TestForm
          document={{
            _id: 'drafts.boolean-test',
            _type: 'test',
            _createdAt: '2026-01-01T00:00:00Z',
            _updatedAt: '2026-01-01T00:00:00Z',
            _rev: '1',
            offSwitch: false,
            onSwitch: true,
          }}
        />
      </TestWrapper>,
    )

    await expect.element(page.getByText('Unset switch')).toBeVisible()
    const unset = page.getByRole('switch', {name: 'Unset switch'})
    const off = page.getByRole('switch', {name: 'Off switch'})
    const on = page.getByRole('switch', {name: 'On switch'})
    await expect.element(unset).toBePartiallyChecked()
    await expect.element(off).not.toBePartiallyChecked()
    await expect.element(off).not.toBeChecked()
    await expect.element(on).toBeChecked()

    const unsetId = unset.element().id
    const offId = off.element().id
    const onId = on.element().id
    const start = thumbOffset(offId)
    const middle = thumbOffset(unsetId)
    const end = thumbOffset(onId)
    expect(start).toBeLessThan(middle)
    expect(middle).toBeLessThan(end)
    expect(middle - start).toBeCloseTo(end - middle, 0)
  })
})
