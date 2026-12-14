import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {configure} from '@chromatic-com/vitest'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {VariantMark, type VariantMarkProps} from '../VariantMark'

// The marks are measured, not archived: the stories and the surfaces' own tests show them.
configure({disableAutoSnapshot: true})

/**
 * The studio's sizes, measured on the hand-drawn mark this one replaced, so that drawing it from
 * `@sanity/icons` kept them: the box, then the drawn diamond inside it.
 */
const SIZES: {
  props: VariantMarkProps
  box: {width: number; height: number}
  diamond: {left: number; top: number; size: number}
}[] = [
  {props: {size: 'inline'}, box: {width: 8, height: 20}, diamond: {left: 0, top: 6, size: 8}},
  {
    props: {size: 'row'},
    box: {width: 21, height: 20},
    diamond: {left: 5.91, top: 5.41, size: 9.19},
  },
  // The outline's path is its inner edge, which engines measure differently once it is stroked,
  // so its painted size is checked on the glyph box, whose viewBox is cropped to the painted ring
  {
    props: {size: 'inline', fill: 'outline'},
    box: {width: 8, height: 20},
    diamond: {left: 0, top: 0, size: 8},
  },
  {
    props: {size: 'row', fill: 'outline'},
    box: {width: 21, height: 20},
    diamond: {left: 5.9, top: 0, size: 9.19},
  },
]

function colourOf(variable: string) {
  const probe = document.createElement('span')
  probe.style.color = `var(${variable})`
  document.querySelector('[data-testid="marks"]')!.appendChild(probe)
  const colour = getComputedStyle(probe).color
  probe.remove()
  return colour
}

describe('VariantMark', () => {
  it.each(SIZES)(
    'draws $props.size $props.fill at the studio size',
    async ({props, box, diamond}) => {
      void render(
        <TestWrapper schemaTypes={[]}>
          <HStack data-testid="marks" align="center" gap={2}>
            <VariantMark data-testid="mark" {...props} />
            <Text type="supporting">Norwegian market</Text>
          </HStack>
        </TestWrapper>,
      )
      await expect.element(page.getByTestId('mark')).toBeVisible()
      const mark = page.getByTestId('mark').element()
      const boxRect = mark.getBoundingClientRect()
      // The glyph box's viewBox is cropped to the painted diamond, so its width is the diamond's
      // width in every engine; engines bound a curved or stroked path a little differently
      const glyph = mark.querySelector('svg')!.getBoundingClientRect()

      expect(boxRect.width).toBeCloseTo(box.width, 1)
      expect(boxRect.height).toBeCloseTo(box.height, 1)
      expect(glyph.left - boxRect.left).toBeCloseTo(diamond.left, 1)
      expect(glyph.width).toBeCloseTo(diamond.size, 1)
      if (props.fill !== 'outline') {
        // The filled diamond sits centred on the row, within the curve bounding of any engine
        const drawn = mark.querySelector('path')!.getBoundingClientRect()
        expect(Math.abs(drawn.top - boxRect.top - diamond.top)).toBeLessThanOrEqual(0.15)
        expect(Math.abs(drawn.height - diamond.size)).toBeLessThanOrEqual(0.15)
      }
    },
  )

  it('is the variant purple at rest, and takes the text colour on a selected row', async () => {
    void render(
      <TestWrapper schemaTypes={[]}>
        <div data-testid="marks">
          <VariantMark data-testid="resting" />
          <div data-selected="">
            <VariantMark data-testid="selected" size="row" />
          </div>
        </div>
      </TestWrapper>,
    )
    await expect.element(page.getByTestId('resting')).toBeVisible()
    const colour = (testId: string) =>
      getComputedStyle(page.getByTestId(testId).element().querySelector('svg')!).color

    expect(colour('resting')).toBe(colourOf('--sanity-color-badge-suggest-icon'))
    expect(colour('selected')).toBe(colourOf('--card-fg-color'))
  })
})
