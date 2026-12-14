import {css} from '#styled-system/css'

/**
 * The canvas of a color scheme in the controls stories. Sets the root `--card-*` variables the
 * kit's `KitProvider` sets in the studio, from the default surface of the theme.
 */
export const scheme = css({
  '--card-bg-color': '{colors.surface.default.bg}',
  '--card-border-color': '{colors.surface.default.border}',
  '--card-fg-color': '{colors.surface.default.fg}',
  '--card-icon-color': '{colors.surface.default.icon}',
  '--card-muted-fg-color': '{colors.surface.default.muted-fg}',
  'backgroundColor': '{colors.surface.default.bg}',
  'color': '{colors.surface.default.fg}',
  'display': 'flex',
  'flex': 1,
  'flexDirection': 'column',
  'fontFamily': '{fonts.sans}',
  'gap': '{spacing.5}',
  'minWidth': 0,
  'padding': '{spacing.5}',
})

export const schemes = css({display: 'flex', flexWrap: 'wrap'})

export const section = css({display: 'flex', flexDirection: 'column', gap: '{spacing.3}'})

export const heading = css({
  color: '{colors.surface.default.muted-fg}',
  fontSize: '{fontSizes.text.1}',
  fontWeight: '{fontWeights.text.semibold}',
  margin: 0,
})

export const row = css({
  alignItems: 'center',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '{spacing.3}',
})

export const rowLabel = css({
  color: '{colors.surface.default.muted-fg}',
  flexShrink: 0,
  fontSize: '{fontSizes.text.0}',
  width: '88px',
})

export const field = css({maxWidth: '320px', width: '100%'})
