import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Card} from '../../../kit'

const styles = stylex.create({
  root: {
    overflow: stylex.firstThatWorks('clip', 'hidden'),
  },
  bar: {
    // The stroke width of the bar, half a rem
    height: '0.5rem',
    backgroundColor: `light-dark(${primitives['--sanity-palette-blue-500']}, ${primitives['--sanity-palette-blue-400']})`,
    transitionProperty: 'transform',
    transitionDuration: '75ms',
  },
})

/**
 * @hidden
 * @beta
 */
export function LinearProgress(props: {
  /** Percentage */
  value: number
}) {
  const {value} = props

  return (
    <Card radius={5} xstyle={styles.root}>
      <Card
        radius={5}
        style={{transform: `translate3d(${value - 100}%, 0, 0)`}}
        xstyle={styles.bar}
      />
    </Card>
  )
}
