import {css} from '#styled-system/css'

export const overlay = css({
  backgroundColor: 'var(--card-backdrop-color)',
  bottom: 0,
  left: 0,
  position: 'absolute',
  right: 0,
  top: 0,
})

/**
 * The positioned frame of the search card. Its size comes from `--search-popover-max-height`,
 * `--search-popover-top` and `--search-popover-width`, which the component derives from the
 * popover constants.
 */
export const searchMotionFrame = css({
  display: 'flex',
  flexDirection: 'column',
  left: '50%',
  maxHeight: 'var(--search-popover-max-height)',
  position: 'absolute',
  top: 'var(--search-popover-top)',
  width: 'var(--search-popover-width)',
})
