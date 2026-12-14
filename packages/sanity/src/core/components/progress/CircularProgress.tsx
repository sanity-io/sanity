import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const SIZE = 43
const STROKE_WIDTH = 3

// `root.width` and `root.height` are `SIZE`: StyleX only takes literals here
const styles = stylex.create({
  root: {
    width: 43,
    height: 43,
    transform: 'rotate(-90deg)',
  },
  background: {
    fill: 'none',
    stroke: `light-dark(${primitives['--sanity-palette-gray-100']}, ${primitives['--sanity-palette-gray-900']})`,
    strokeWidth: 3,
  },
  progress: {
    fill: 'none',
    stroke: `light-dark(${primitives['--sanity-palette-blue-500']}, ${primitives['--sanity-palette-blue-400']})`,
    strokeWidth: 3,
    transitionProperty: 'stroke-dashoffset',
    transitionDuration: '75ms',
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
    <svg {...stylex.props(styles.root)} viewBox={viewBox}>
      <circle {...stylex.props(styles.background)} cx={SIZE} cy={SIZE} r={radius} />
      <circle
        {...stylex.props(styles.progress)}
        cx={SIZE}
        cy={SIZE}
        r={radius}
        style={{
          strokeDasharray: circ,
          strokeDashoffset: `${offset}px`,
        }}
      />
    </svg>
  )
}
