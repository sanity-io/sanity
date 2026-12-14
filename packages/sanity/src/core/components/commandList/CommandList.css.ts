import {css} from '#styled-system/css'

/** Set inline by `CommandList` to the pixel offset of the focus ring */
export const focusRingOffsetVar = '--command-list-focus-ring-offset'

/** Set inline by `CommandList` to the pixel height of all the (virtual) rows together */
export const totalSizeVar = '--command-list-total-size'

/** The scroller. Shows the focus ring overlay while it has keyboard focus. */
export const virtualListBox = css({
  'height': '100%',
  'outline': 'none',
  'overflowX': 'hidden',
  'overflowY': 'auto',
  'overscrollBehavior': 'contain',
  'width': '100%',
  '&:focus-visible > [data-ui="CommandListFocusOverlay"]': {
    // The studio focus ring: 1px, drawn inside the box
    boxShadow: 'inset 0 0 0 1px var(--card-focus-ring-color)',
  },
})

/** A focus ring overlay over the command list, with adjustable offset */
export const focusOverlay = css({
  borderRadius: 'var(--sanity-radius-1)',
  bottom: `calc(var(${focusRingOffsetVar}) * -1)`,
  left: `calc(var(${focusRingOffsetVar}) * -1)`,
  pointerEvents: 'none',
  position: 'absolute',
  right: `calc(var(${focusRingOffsetVar}) * -1)`,
  top: `calc(var(${focusRingOffsetVar}) * -1)`,
  zIndex: 2,
})

/**
 * Appears over command list items to cancel existing `:hover` states of all their child elements.
 * It only appears if hover capabilities are available (not on touch devices).
 */
export const pointerOverlay = css({
  'bottom': 0,
  'display': 'none',
  'left': 0,
  'position': 'absolute',
  'right': 0,
  'top': 0,
  'zIndex': 1,
  '@media (hover: hover)': {
    '&[data-enabled="true"]': {
      display: 'block',
    },
  },
})

export const virtualListChild = css({
  height: `var(${totalSizeVar})`,
  listStyle: 'none',
  position: 'relative',
  width: '100%',
})
