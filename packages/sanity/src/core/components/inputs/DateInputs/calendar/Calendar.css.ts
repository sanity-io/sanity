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

/** The time input keeps the width of its own content, so that the button beside it does not wrap. */
export const timeInputBox = css({
  flexShrink: 0,
  width: 'max-content',
})
