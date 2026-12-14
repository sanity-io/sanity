import {css} from '#styled-system/css'

/** The page of a story: the surface and the text color of the scheme, with room for a popup */
export const storyCanvas = css({
  'boxSizing': 'border-box',
  'minHeight': '420px',
  'padding': '{spacing.4}',
  'backgroundColor': '{colors.surface.default.bg}',
  'color': '{colors.surface.default.fg}',
  'fontFamily': '{fonts.sans}',
  '--card-bg-color': '{colors.surface.default.bg}',
  '--card-fg-color': '{colors.surface.default.fg}',
  '--card-border-color': '{colors.surface.default.border}',
  '--card-muted-fg-color': '{colors.surface.default.muted-fg}',
  '--card-icon-color': '{colors.surface.default.icon}',
  '--card-focus-ring-color': '{colors.focus-ring}',
})

export const storyRow = css({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '{spacing.4}',
})
