import {css} from '#styled-system/css'

/** Paints a surface with the colours of the tone around it, as v4's `Card tone="inherit"` did. */
export const inheritedSurface = css({
  backgroundColor: 'var(--card-bg-color)',
  color: 'var(--card-fg-color)',
})
