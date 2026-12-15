import {css} from '#styled-system/css'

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
