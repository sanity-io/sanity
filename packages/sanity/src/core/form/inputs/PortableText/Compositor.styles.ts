import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const BORDER = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`
const FOCUS_RING = `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color), ${BORDER}`

export const styles = stylex.create({
  root: {
    position: 'relative',
  },
  wrapper: {
    overflow: 'clip',
    padding: '1px',
    position: 'relative',
    zIndex: 1,
  },
  border: {
    borderRadius: primitives['--sanity-radius-2'],
    bottom: 0,
    boxShadow: BORDER,
    left: 0,
    pointerEvents: 'none',
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 2,
  },
  borderFocused: {
    boxShadow: FOCUS_RING,
  },
  // This element only wraps the input when in "fullscreen" mode
  expandedLayer: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  fill: {
    height: '100%',
  },
})

// The expanded layer's only child is the editor's root, which has to fill it. It is the upload
// target's element, which this file does not render, so the rule is a plain rule in a stylesheet
// that React hoists into the head once.
export const EXPANDED_LAYER_CSS = `
[data-pte-expanded-layer] > div {
  height: 100%;
}
`
