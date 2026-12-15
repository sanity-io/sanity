// Generated once from the theme's `colors.bleed.<tone>.<state>.*` tokens: the `--card-*` variables of
// a tab (a bleed button) per tone and state. Selected is the pressed state, as it is for a button.
import {css} from '#styled-system/css'

/** Tab colors per tone: enabled, hovered, pressed (also selected) and disabled */
export const tabTone = {
  default: css({
    '--card-bg-color': '{colors.bleed.default.enabled.bg}',
    '--card-fg-color': '{colors.bleed.default.enabled.fg}',
    '--card-muted-fg-color': '{colors.bleed.default.enabled.muted-fg}',
    '--card-icon-color': '{colors.bleed.default.enabled.icon}',
    '@media (hover: hover)': {
      '&:not([data-disabled]):hover': {
        '--card-bg-color': '{colors.bleed.default.hovered.bg}',
        '--card-fg-color': '{colors.bleed.default.hovered.fg}',
        '--card-muted-fg-color': '{colors.bleed.default.hovered.muted-fg}',
        '--card-icon-color': '{colors.bleed.default.hovered.icon}',
      },
      '&:not([data-disabled]):active': {
        '--card-bg-color': '{colors.bleed.default.pressed.bg}',
        '--card-fg-color': '{colors.bleed.default.pressed.fg}',
        '--card-muted-fg-color': '{colors.bleed.default.pressed.muted-fg}',
        '--card-icon-color': '{colors.bleed.default.pressed.icon}',
      },
    },
    '&[data-selected]:not([data-disabled])': {
      '--card-bg-color': '{colors.bleed.default.pressed.bg}',
      '--card-fg-color': '{colors.bleed.default.pressed.fg}',
      '--card-muted-fg-color': '{colors.bleed.default.pressed.muted-fg}',
      '--card-icon-color': '{colors.bleed.default.pressed.icon}',
    },
    '&[data-disabled]': {
      '--card-bg-color': '{colors.bleed.default.disabled.bg}',
      '--card-fg-color': '{colors.bleed.default.disabled.fg}',
      '--card-muted-fg-color': '{colors.bleed.default.disabled.muted-fg}',
      '--card-icon-color': '{colors.bleed.default.disabled.icon}',
    },
  }),
  primary: css({
    '--card-bg-color': '{colors.bleed.primary.enabled.bg}',
    '--card-fg-color': '{colors.bleed.primary.enabled.fg}',
    '--card-muted-fg-color': '{colors.bleed.primary.enabled.muted-fg}',
    '--card-icon-color': '{colors.bleed.primary.enabled.icon}',
    '@media (hover: hover)': {
      '&:not([data-disabled]):hover': {
        '--card-bg-color': '{colors.bleed.primary.hovered.bg}',
        '--card-fg-color': '{colors.bleed.primary.hovered.fg}',
        '--card-muted-fg-color': '{colors.bleed.primary.hovered.muted-fg}',
        '--card-icon-color': '{colors.bleed.primary.hovered.icon}',
      },
      '&:not([data-disabled]):active': {
        '--card-bg-color': '{colors.bleed.primary.pressed.bg}',
        '--card-fg-color': '{colors.bleed.primary.pressed.fg}',
        '--card-muted-fg-color': '{colors.bleed.primary.pressed.muted-fg}',
        '--card-icon-color': '{colors.bleed.primary.pressed.icon}',
      },
    },
    '&[data-selected]:not([data-disabled])': {
      '--card-bg-color': '{colors.bleed.primary.pressed.bg}',
      '--card-fg-color': '{colors.bleed.primary.pressed.fg}',
      '--card-muted-fg-color': '{colors.bleed.primary.pressed.muted-fg}',
      '--card-icon-color': '{colors.bleed.primary.pressed.icon}',
    },
    '&[data-disabled]': {
      '--card-bg-color': '{colors.bleed.primary.disabled.bg}',
      '--card-fg-color': '{colors.bleed.primary.disabled.fg}',
      '--card-muted-fg-color': '{colors.bleed.primary.disabled.muted-fg}',
      '--card-icon-color': '{colors.bleed.primary.disabled.icon}',
    },
  }),
  positive: css({
    '--card-bg-color': '{colors.bleed.positive.enabled.bg}',
    '--card-fg-color': '{colors.bleed.positive.enabled.fg}',
    '--card-muted-fg-color': '{colors.bleed.positive.enabled.muted-fg}',
    '--card-icon-color': '{colors.bleed.positive.enabled.icon}',
    '@media (hover: hover)': {
      '&:not([data-disabled]):hover': {
        '--card-bg-color': '{colors.bleed.positive.hovered.bg}',
        '--card-fg-color': '{colors.bleed.positive.hovered.fg}',
        '--card-muted-fg-color': '{colors.bleed.positive.hovered.muted-fg}',
        '--card-icon-color': '{colors.bleed.positive.hovered.icon}',
      },
      '&:not([data-disabled]):active': {
        '--card-bg-color': '{colors.bleed.positive.pressed.bg}',
        '--card-fg-color': '{colors.bleed.positive.pressed.fg}',
        '--card-muted-fg-color': '{colors.bleed.positive.pressed.muted-fg}',
        '--card-icon-color': '{colors.bleed.positive.pressed.icon}',
      },
    },
    '&[data-selected]:not([data-disabled])': {
      '--card-bg-color': '{colors.bleed.positive.pressed.bg}',
      '--card-fg-color': '{colors.bleed.positive.pressed.fg}',
      '--card-muted-fg-color': '{colors.bleed.positive.pressed.muted-fg}',
      '--card-icon-color': '{colors.bleed.positive.pressed.icon}',
    },
    '&[data-disabled]': {
      '--card-bg-color': '{colors.bleed.positive.disabled.bg}',
      '--card-fg-color': '{colors.bleed.positive.disabled.fg}',
      '--card-muted-fg-color': '{colors.bleed.positive.disabled.muted-fg}',
      '--card-icon-color': '{colors.bleed.positive.disabled.icon}',
    },
  }),
  caution: css({
    '--card-bg-color': '{colors.bleed.caution.enabled.bg}',
    '--card-fg-color': '{colors.bleed.caution.enabled.fg}',
    '--card-muted-fg-color': '{colors.bleed.caution.enabled.muted-fg}',
    '--card-icon-color': '{colors.bleed.caution.enabled.icon}',
    '@media (hover: hover)': {
      '&:not([data-disabled]):hover': {
        '--card-bg-color': '{colors.bleed.caution.hovered.bg}',
        '--card-fg-color': '{colors.bleed.caution.hovered.fg}',
        '--card-muted-fg-color': '{colors.bleed.caution.hovered.muted-fg}',
        '--card-icon-color': '{colors.bleed.caution.hovered.icon}',
      },
      '&:not([data-disabled]):active': {
        '--card-bg-color': '{colors.bleed.caution.pressed.bg}',
        '--card-fg-color': '{colors.bleed.caution.pressed.fg}',
        '--card-muted-fg-color': '{colors.bleed.caution.pressed.muted-fg}',
        '--card-icon-color': '{colors.bleed.caution.pressed.icon}',
      },
    },
    '&[data-selected]:not([data-disabled])': {
      '--card-bg-color': '{colors.bleed.caution.pressed.bg}',
      '--card-fg-color': '{colors.bleed.caution.pressed.fg}',
      '--card-muted-fg-color': '{colors.bleed.caution.pressed.muted-fg}',
      '--card-icon-color': '{colors.bleed.caution.pressed.icon}',
    },
    '&[data-disabled]': {
      '--card-bg-color': '{colors.bleed.caution.disabled.bg}',
      '--card-fg-color': '{colors.bleed.caution.disabled.fg}',
      '--card-muted-fg-color': '{colors.bleed.caution.disabled.muted-fg}',
      '--card-icon-color': '{colors.bleed.caution.disabled.icon}',
    },
  }),
  critical: css({
    '--card-bg-color': '{colors.bleed.critical.enabled.bg}',
    '--card-fg-color': '{colors.bleed.critical.enabled.fg}',
    '--card-muted-fg-color': '{colors.bleed.critical.enabled.muted-fg}',
    '--card-icon-color': '{colors.bleed.critical.enabled.icon}',
    '@media (hover: hover)': {
      '&:not([data-disabled]):hover': {
        '--card-bg-color': '{colors.bleed.critical.hovered.bg}',
        '--card-fg-color': '{colors.bleed.critical.hovered.fg}',
        '--card-muted-fg-color': '{colors.bleed.critical.hovered.muted-fg}',
        '--card-icon-color': '{colors.bleed.critical.hovered.icon}',
      },
      '&:not([data-disabled]):active': {
        '--card-bg-color': '{colors.bleed.critical.pressed.bg}',
        '--card-fg-color': '{colors.bleed.critical.pressed.fg}',
        '--card-muted-fg-color': '{colors.bleed.critical.pressed.muted-fg}',
        '--card-icon-color': '{colors.bleed.critical.pressed.icon}',
      },
    },
    '&[data-selected]:not([data-disabled])': {
      '--card-bg-color': '{colors.bleed.critical.pressed.bg}',
      '--card-fg-color': '{colors.bleed.critical.pressed.fg}',
      '--card-muted-fg-color': '{colors.bleed.critical.pressed.muted-fg}',
      '--card-icon-color': '{colors.bleed.critical.pressed.icon}',
    },
    '&[data-disabled]': {
      '--card-bg-color': '{colors.bleed.critical.disabled.bg}',
      '--card-fg-color': '{colors.bleed.critical.disabled.fg}',
      '--card-muted-fg-color': '{colors.bleed.critical.disabled.muted-fg}',
      '--card-icon-color': '{colors.bleed.critical.disabled.icon}',
    },
  }),
  suggest: css({
    '--card-bg-color': '{colors.bleed.suggest.enabled.bg}',
    '--card-fg-color': '{colors.bleed.suggest.enabled.fg}',
    '--card-muted-fg-color': '{colors.bleed.suggest.enabled.muted-fg}',
    '--card-icon-color': '{colors.bleed.suggest.enabled.icon}',
    '@media (hover: hover)': {
      '&:not([data-disabled]):hover': {
        '--card-bg-color': '{colors.bleed.suggest.hovered.bg}',
        '--card-fg-color': '{colors.bleed.suggest.hovered.fg}',
        '--card-muted-fg-color': '{colors.bleed.suggest.hovered.muted-fg}',
        '--card-icon-color': '{colors.bleed.suggest.hovered.icon}',
      },
      '&:not([data-disabled]):active': {
        '--card-bg-color': '{colors.bleed.suggest.pressed.bg}',
        '--card-fg-color': '{colors.bleed.suggest.pressed.fg}',
        '--card-muted-fg-color': '{colors.bleed.suggest.pressed.muted-fg}',
        '--card-icon-color': '{colors.bleed.suggest.pressed.icon}',
      },
    },
    '&[data-selected]:not([data-disabled])': {
      '--card-bg-color': '{colors.bleed.suggest.pressed.bg}',
      '--card-fg-color': '{colors.bleed.suggest.pressed.fg}',
      '--card-muted-fg-color': '{colors.bleed.suggest.pressed.muted-fg}',
      '--card-icon-color': '{colors.bleed.suggest.pressed.icon}',
    },
    '&[data-disabled]': {
      '--card-bg-color': '{colors.bleed.suggest.disabled.bg}',
      '--card-fg-color': '{colors.bleed.suggest.disabled.fg}',
      '--card-muted-fg-color': '{colors.bleed.suggest.disabled.muted-fg}',
      '--card-icon-color': '{colors.bleed.suggest.disabled.icon}',
    },
  }),
}
