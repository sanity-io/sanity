import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const SIZE = 43
const STROKE_WIDTH = 3

const styles = stylex.create({
  root: {
    height: SIZE,
    transform: 'rotate(-90deg)',
    width: SIZE,
  },
  track: {
    fill: 'none',
    stroke: `light-dark(${primitives['--sanity-palette-gray-100']}, ${primitives['--sanity-palette-gray-900']})`,
    strokeWidth: STROKE_WIDTH,
  },
  progress: {
    fill: 'none',
    stroke: semantic['--sanity-color-solid-primary-enabled-bg'],
    strokeWidth: STROKE_WIDTH,
    transition: 'stroke-dashoffset 75ms',
  },
})

/**
 * @hidden
 * @beta
 */
export function CircularProgress(props: {
  /** Percentage */
  value: number
}) {
  const {value: valueProp} = props
  const value = Math.min(Math.max(valueProp, 0), 100)
  const radius = SIZE / 2 - STROKE_WIDTH / 2
  const circ = 2 * Math.PI * radius
  const offset = ((100 - value) / 100) * circ
  const viewBox = `${SIZE / 2} ${SIZE / 2} ${SIZE} ${SIZE}`

  return (
    <svg viewBox={viewBox} {...stylex.props(styles.root)}>
      <circle cx={SIZE} cy={SIZE} r={radius} {...stylex.props(styles.track)} />
      <circle
        cx={SIZE}
        cy={SIZE}
        r={radius}
        {...stylex.props(styles.progress)}
        style={{
          strokeDasharray: circ,
          strokeDashoffset: `${offset}px`,
        }}
      />
    </svg>
  )
}
