import {css} from '#styled-system/css'

/** Set inline by `CommandList`, in px */
export const focusOffsetVar = '--command-list-focus-offset'
export const listHeightVar = '--command-list-height'

export const virtualListBox = css({
  height: '100%',
  outline: 'none',
  overflowX: 'hidden',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  width: '100%',
})

/** Conditionally render a focus ring overlay over the command list, with adjustable offset */
export const focusOverlay = css({
  'bottom': 'calc(var(--command-list-focus-offset) * -1)',
  'borderRadius': '{radii.1}',
  'left': 'calc(var(--command-list-focus-offset) * -1)',
  'pointerEvents': 'none',
  'position': 'absolute',
  'right': 'calc(var(--command-list-focus-offset) * -1)',
  'top': 'calc(var(--command-list-focus-offset) * -1)',
  'zIndex': 2,

  '[data-command-list]:focus-visible &': {
    boxShadow:
      'inset 0 0 0 max(0px, calc({spacing.focus-ring.offset} * -1)) var(--card-focus-ring-color), 0 0 0 max(0px, {spacing.focus-ring.offset}) {colors.surface.default.bg}, 0 0 0 max(0px, calc({spacing.focus-ring.offset} + {sizes.focus-ring.width})) var(--card-focus-ring-color)',
  },
})

/*
 * Conditionally appears over command list items to cancel existing :hover states for all child elements.
 * It should only appear if hover capabilities are available (not on touch devices)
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

export const virtualListChildBox = css({
  position: 'relative',
  width: '100%',
  height: 'var(--command-list-height)',
})
