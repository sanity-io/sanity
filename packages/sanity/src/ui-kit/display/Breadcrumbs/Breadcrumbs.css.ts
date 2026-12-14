import {css} from '#styled-system/css'

export const breadcrumbs = css({
  alignItems: 'center',
  display: 'flex',
  lineHeight: 0,
  listStyle: 'none',
  margin: 0,
  padding: 0,
  whiteSpace: 'nowrap',
})

export const item = css({
  listStyle: 'none',
})

/** The button that expands the collapsed items; v4 rendered a small bleed `Button` */
export const expand = css({
  'appearance': 'none',
  'background': '{colors.bleed.default.enabled.bg}',
  'border': 0,
  'borderRadius': '{radii.2}',
  'color': '{colors.bleed.default.enabled.fg}',
  'cursor': 'pointer',
  'font': 'inherit',
  'margin': 'calc({spacing.1} * -1)',
  'outline': 'none',
  'padding': '{spacing.1}',
  '@media (hover: hover)': {
    '&:hover': {
      background: '{colors.bleed.default.hovered.bg}',
      color: '{colors.bleed.default.hovered.fg}',
    },
  },
  '&:active, &[data-popup-open]': {
    background: '{colors.bleed.default.pressed.bg}',
    color: '{colors.bleed.default.pressed.fg}',
  },
  '&:focus-visible': {
    boxShadow:
      '0 0 0 {sizes.focus-ring.width} var(--card-bg-color), 0 0 0 calc({sizes.focus-ring.width} * 3) var(--card-focus-ring-color)',
  },
})

export const positioner = css({
  zIndex: '{zIndex.popover}',
})

/**
 * The popup renders in a portal, out of the Card the breadcrumbs sit in, so its colors fall back to
 * the default surface when the page root has no `--card-*` variables.
 */
export const popup = css({
  background: 'var(--card-bg-color, {colors.surface.default.bg})',
  borderRadius: '{radii.3}',
  boxShadow: '{shadows.elevation.2}',
  color: 'var(--card-fg-color, {colors.surface.default.fg})',
  maxHeight: 'var(--available-height)',
  maxWidth: 'var(--available-width)',
  outline: 'none',
  overflow: 'auto',
})

export const hiddenItems = css({
  display: 'grid',
  gridAutoRows: 'min-content',
  gridTemplateColumns: 'minmax(0, 1fr)',
  listStyle: 'none',
  margin: 0,
})
