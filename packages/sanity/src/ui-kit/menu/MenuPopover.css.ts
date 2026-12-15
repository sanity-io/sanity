import {css} from '#styled-system/css'

/** The positioning box of a popup. `z-index` is set inline from the layer */
export const menuPositioner = css({
  'outline': 'none',
  '&[data-reference-hidden]': {
    visibility: 'hidden',
    pointerEvents: 'none',
  },
})

/**
 * The surface of a menu popup: a card on the theme's popover elevation. The `--card-*` variables
 * of its tone and scheme come from `theme/portalTheme.tsx`.
 */
export const menuPopup = css({
  'boxSizing': 'border-box',
  'display': 'flex',
  'flexDirection': 'column',
  'outline': 'none',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  'fontFamily': '{fonts.sans}',
  'borderRadius': '{radii.3}',
  'boxShadow': '{shadows.elevation.3}',
  'transition': 'opacity {durations.fast} {easings.out}',
  '&[data-starting-style], &[data-ending-style]': {
    opacity: '0',
  },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
  },
  '&[data-overflow=auto]': {overflow: 'auto'},
  '&[data-constrain-size]': {
    maxHeight: 'calc(var(--available-height) - var(--kit-popover-margin-y, 0px))',
  },
  '&[data-match-width]': {width: 'var(--anchor-width)', maxWidth: 'var(--anchor-width)'},
  '&[data-radius="0"]': {borderRadius: '{radii.0}'},
  '&[data-radius="1"]': {borderRadius: '{radii.1}'},
  '&[data-radius="2"]': {borderRadius: '{radii.2}'},
  '&[data-radius="3"]': {borderRadius: '{radii.3}'},
  '&[data-radius="4"]': {borderRadius: '{radii.4}'},
  '&[data-radius="5"]': {borderRadius: '{radii.5}'},
  '&[data-radius="6"]': {borderRadius: '{radii.6}'},
  '&[data-radius=full]': {borderRadius: '9999px'},
  '&[data-shadow="0"]': {boxShadow: 'none'},
  '&[data-shadow="1"]': {boxShadow: '{shadows.elevation.1}'},
  '&[data-shadow="2"]': {boxShadow: '{shadows.elevation.2}'},
  '&[data-shadow="3"]': {boxShadow: '{shadows.elevation.3}'},
  '&[data-shadow="4"]': {boxShadow: '{shadows.elevation.4}'},
  '&[data-shadow="5"]': {boxShadow: '{shadows.elevation.5}'},
})
