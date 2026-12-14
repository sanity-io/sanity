import {css} from '#styled-system/css'

// The canvas the overlay stories render on. `KitProvider` is another worker's area, so the story
// sets the scheme and the surface colours itself.
export const frame = css({
  'boxSizing': 'border-box',
  'minHeight': '100vh',
  'padding': '{spacing.5}',
  'backgroundColor': '{colors.surface.default.bg}',
  'color': '{colors.surface.default.fg}',
  'fontFamily': '{fonts.sans}',
  'fontSize': '{fontSizes.text.1}',
  'lineHeight': '{lineHeights.text.1}',
  '&[data-scheme="light"]': {colorScheme: 'light'},
  '&[data-scheme="dark"]': {colorScheme: 'dark'},
})

export const row = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '{spacing.4}',
})

export const trigger = css({
  'boxSizing': 'border-box',
  'padding': '{spacing.2} {spacing.3}',
  'border': '1px solid {colors.surface.default.border}',
  'borderRadius': '{radii.2}',
  'backgroundColor': 'transparent',
  'color': 'inherit',
  'font': 'inherit',
  'cursor': 'pointer',
  '&:focus-visible': {
    outline: '{sizes.focus-ring.width} solid {colors.focus-ring}',
    outlineOffset: '2px',
  },
})

export const content = css({
  padding: '{spacing.3}',
  maxWidth: '220px',
})

export const muted = css({
  color: 'var(--card-muted-fg-color)',
})
