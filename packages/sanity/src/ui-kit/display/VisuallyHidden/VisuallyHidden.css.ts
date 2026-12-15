import {css} from '#styled-system/css'

const hiddenStyle = {
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: '1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
} as const

export const visuallyHidden = css(hiddenStyle)

/** Becomes visible while it has keyboard focus, e.g. a skip link */
export const visibleOnFocus = css({
  '&:not(:focus-visible)': hiddenStyle,
})
