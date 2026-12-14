import * as stylex from '@stylexjs/stylex'

/**
 * Text and icon colours that follow the `StudioCard` they sit in. Astryx `Text` and `Icon` read
 * the page theme, not the nearest card, so a tinted card (a banner, the status bar of a revision)
 * needs `color="inherit"` plus these.
 */
export const textStyles = stylex.create({
  muted: {color: 'var(--card-muted-fg-color)'},
  icon: {color: 'var(--card-icon-color)'},
  fg: {color: 'var(--card-fg-color)'},
  link: {color: 'var(--card-link-color)'},
})
