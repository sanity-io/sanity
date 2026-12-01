import {configure} from '@chromatic-com/vitest'
import {Flex, Text} from 'ui5'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {VariantMark, type VariantMarkProps} from '../VariantMark'

// The marks are measured, not archived: the stories and the surfaces' own tests show them.
configure({disableAutoSnapshot: true})

/**
 * The studio's sizes, measured on the hand-drawn mark this one replaced, so that drawing it from
 * `@sanity/icons` changed no pixel: the box, then the drawn diamond inside it.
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
  // The outline's path is its inner edge; its 0.3 stroke paints the rest of the 8px and 9.2px
  {
    props: {size: 'inline', fill: 'outline'},
    box: {width: 8, height: 20},
    diamond: {left: 0.12, top: 6.12, size: 7.75},
  },
  {
    props: {size: 'row', fill: 'outline'},
    box: {width: 21, height: 20},
    diamond: {left: 6.05, top: 5.55, size: 8.9},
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
          <Flex data-testid="marks" alignItems="center" gap={2}>
            <VariantMark data-testid="mark" {...props} />
            <Text size={1}>Norwegian market</Text>
          </Flex>
        </TestWrapper>,
      )
      await expect.element(page.getByTestId('mark')).toBeVisible()
      const mark = page.getByTestId('mark').element()
      const boxRect = mark.getBoundingClientRect()
      const drawn = mark.querySelector('path')!.getBoundingClientRect()

      expect(boxRect.width).toBeCloseTo(box.width, 1)
      expect(boxRect.height).toBeCloseTo(box.height, 1)
      expect(drawn.left - boxRect.left).toBeCloseTo(diamond.left, 1)
      expect(drawn.top - boxRect.top).toBeCloseTo(diamond.top, 1)
      expect(drawn.width).toBeCloseTo(diamond.size, 1)
      expect(drawn.height).toBeCloseTo(diamond.size, 1)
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

    expect(colour('resting')).toBe(colourOf('--card-badge-suggest-icon-color'))
    expect(colour('selected')).toBe(colourOf('--card-fg-color'))
  })
})
