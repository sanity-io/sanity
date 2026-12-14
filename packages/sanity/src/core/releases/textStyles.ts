import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/**
 * Text and icon colours that follow the `StudioCard` or menu row they sit in. Astryx `Text` and
 * `Icon` read the page theme, not the nearest card, so text on a tinted or selected surface needs
 * `color="inherit"` plus these.
 */
export const textStyles = stylex.create({
  muted: {color: 'var(--card-muted-fg-color)'},
  icon: {color: 'var(--card-icon-color)'},
  fg: {color: 'var(--card-fg-color)'},
  /** A small uppercase label, v4's `Eyebrow` at size 1. */
  eyebrow: {
    fontSize: primitives['--sanity-font-label-1-font-size'],
    fontWeight: 600,
    letterSpacing: primitives['--sanity-font-label-1-letter-spacing'],
    lineHeight: primitives['--sanity-font-label-1-line-height'],
    textTransform: 'uppercase',
  },
})
