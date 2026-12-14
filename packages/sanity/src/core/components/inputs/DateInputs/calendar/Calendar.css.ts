import {css} from '#styled-system/css'

/**
 * A stable element to move focus to between renders of the calendar grid. It takes up no room and
 * has no outline.
 */
export const preserveFocus = css({
  overflow: 'hidden',
  position: 'absolute',
  outline: 'none',
})

/** The header of the carousel month picker. It sticks to the top of the popover. */
export const carouselHeader = css({
  borderBottom: '1px solid var(--card-border-color)',
  minHeight: '55px',
  position: 'sticky',
  top: 0,
})

export const footer = css({
  borderTop: '1px solid var(--card-border-color)',
})

export const timePresets = css({
  marginTop: '5px',
})
