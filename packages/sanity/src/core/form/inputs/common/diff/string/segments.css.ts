import {css} from '#styled-system/css'

/** The bleed button's pressed colours of a tone mark the segments that a release changed */
export const segmentToneClass = {
  default: css({
    backgroundColor: '{colors.bleed.default.pressed.bg}',
    color: '{colors.bleed.default.pressed.fg}',
    textDecoration: 'none',
  }),
  neutral: css({
    backgroundColor: '{colors.bleed.default.pressed.bg}',
    color: '{colors.bleed.default.pressed.fg}',
    textDecoration: 'none',
  }),
  primary: css({
    backgroundColor: '{colors.bleed.primary.pressed.bg}',
    color: '{colors.bleed.primary.pressed.fg}',
    textDecoration: 'none',
  }),
  suggest: css({
    backgroundColor: '{colors.bleed.suggest.pressed.bg}',
    color: '{colors.bleed.suggest.pressed.fg}',
    textDecoration: 'none',
  }),
  positive: css({
    backgroundColor: '{colors.bleed.positive.pressed.bg}',
    color: '{colors.bleed.positive.pressed.fg}',
    textDecoration: 'none',
  }),
  caution: css({
    backgroundColor: '{colors.bleed.caution.pressed.bg}',
    color: '{colors.bleed.caution.pressed.fg}',
    textDecoration: 'none',
  }),
  critical: css({
    backgroundColor: '{colors.bleed.critical.pressed.bg}',
    color: '{colors.bleed.critical.pressed.fg}',
    textDecoration: 'none',
  }),
} as const
