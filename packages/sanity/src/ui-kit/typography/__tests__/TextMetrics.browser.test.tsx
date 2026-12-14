import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {KitProvider} from '../../theme'
import {Code} from '../Code/Code'
import {Eyebrow} from '../Eyebrow/Eyebrow'
import {Heading} from '../Heading/Heading'
import {Label} from '../Label/Label'
import {Text} from '../Text/Text'

/**
 * The line height and the trimmed height of every size, as `ui5`'s `Text`, `Heading`, `Code` and
 * `Eyebrow` render them (the studio's own call sites use these), and as `@sanity/ui` v4's `Label`
 * does. A trimmed element is as high as the space between its baseline and its cap height, so the
 * rows built from it (a menu row is 24px of padding and one line of size 1 text) add up to the
 * heights the studio had.
 */
const TEXT = [
  [15, 7],
  [19.5, 9.5],
  [22.5, 10.5],
  [27, 13],
  [31.5, 15.5],
]
const CODE = [
  [15, 7],
  [19.5, 9.5],
  [24, 12],
  [28.5, 14.5],
  [33, 17],
]
const HEADING = [
  [16.25, 8.25],
  [20, 10],
  [26.25, 14.25],
  [33.75, 19.75],
  [41.25, 25.25],
  [47.5, 27.5],
]
const EYEBROW = [
  [9.315, 5.3],
  [10.925, 5.92],
  [12.42, 6.41],
  [14.0875, 7.09],
  [15.64, 7.63],
  [17.25, 8.25],
]
const LABEL = [
  [10, 6],
  [11, 7],
  [12, 8],
  [13, 9],
  [14, 10],
  [15, 11],
]

/** Each size sits in a block that contains its trimmed margins, so its height can be measured */
function Measured(props: {
  Component: typeof Text | typeof Heading | typeof Code | typeof Eyebrow | typeof Label
  sizes: number[][]
}) {
  const {Component, sizes} = props
  return (
    <>
      {sizes.map((_, size) => (
        <div data-size={size} key={size} style={{display: 'flow-root'}}>
          <Component as="div" size={size as never} trim>
            Hello
          </Component>
        </div>
      ))}
    </>
  )
}

const SETS = [
  {name: 'Text', Component: Text, sizes: TEXT},
  {name: 'Code', Component: Code, sizes: CODE},
  {name: 'Heading', Component: Heading, sizes: HEADING},
  {name: 'Eyebrow', Component: Eyebrow, sizes: EYEBROW},
  {name: 'Label', Component: Label, sizes: LABEL},
] as const

describe('the metrics of trimmed text', () => {
  it.each(SETS)('$name has the line height and trimmed height of every size', async (set) => {
    const {container} = await render(
      <KitProvider scheme="light">
        <Measured Component={set.Component as never} sizes={set.sizes} />
      </KitProvider>,
    )
    set.sizes.forEach(([lineHeight, height], size) => {
      const block = container.querySelector(`[data-size="${size}"]`)!
      const text = block.firstElementChild!
      expect(parseFloat(getComputedStyle(text).lineHeight), `${set.name} ${size} line`).toBeCloseTo(
        lineHeight,
        1,
      )
      expect(block.getBoundingClientRect().height, `${set.name} ${size} height`).toBeCloseTo(
        height,
        1,
      )
    })
  })
})
