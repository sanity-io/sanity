import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  root: {
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    borderRadius: primitives['--sanity-radius-5'],
    overflow: 'clip',
  },
  bar: {
    backgroundColor: semantic['--sanity-color-solid-primary-enabled-bg'],
    borderRadius: primitives['--sanity-radius-5'],
    height: '0.5rem',
    transition: 'transform 75ms',
  },
  value: (percent: number) => ({
    transform: `translate3d(${percent - 100}%, 0, 0)`,
  }),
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
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.bar, styles.value(value))} />
    </div>
  )
}
