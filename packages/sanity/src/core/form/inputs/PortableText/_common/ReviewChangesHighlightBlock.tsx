import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  root: {
    position: 'absolute',
    borderRadius: primitives['--sanity-radius-3'],
    top: `calc(-1 * ${primitives['--sanity-space-2']})`,
    bottom: `calc(-2 * ${primitives['--sanity-space-1']})`,
    right: primitives['--sanity-space-1'],
    left: primitives['--sanity-space-1'],
    backgroundColor: `color-mix(in srgb, ${primitives['--sanity-palette-yellow-500']} 20%, transparent)`,
    pointerEvents: 'none',
  },
  fullScreen: {
    left: `calc(${primitives['--sanity-space-4']} + ${primitives['--sanity-space-1']})`,
  },
})

export function ReviewChangesHighlightBlock(props: {fullScreen: boolean}) {
  return <div {...stylex.props(styles.root, props.fullScreen && styles.fullScreen)} />
}
