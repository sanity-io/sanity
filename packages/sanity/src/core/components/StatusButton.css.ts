import {css} from '#styled-system/css'

/** Set inline by `StatusButton` to the dot colour of its tone */
export const dotColorVar = '--status-button-dot-color'

export const statusButton = css({
  display: 'inline-flex',
  position: 'relative',
})

/** The status dot, in the top right corner of the button it marks. */
export const statusDot = css({
  backgroundColor: `var(${dotColorVar})`,
  borderRadius: '3px',
  boxShadow: '0 0 0 1px var(--card-bg-color)',
  height: '4px',
  pointerEvents: 'none',
  position: 'absolute',
  right: '6px',
  top: '6px',
  width: '4px',
})
