// Generated once from the theme token names, then maintained by hand. One entry per tone and per
// selectable state, because StyleX needs every token key as a literal.
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/** Declares the `--card-*` custom properties of each surface tone. */
export const toneStyles = stylex.create({
  default: {
    '--card-bg-color': semantic['--sanity-color-surface-default-bg'],
    '--card-muted-bg-color': semantic['--sanity-color-surface-default-muted-bg'],
    '--card-fg-color': semantic['--sanity-color-surface-default-fg'],
    '--card-muted-fg-color': semantic['--sanity-color-surface-default-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-surface-default-muted-fg'],
    '--card-border-color': semantic['--sanity-color-surface-default-border'],
    '--card-icon-color': semantic['--sanity-color-surface-default-icon'],
    '--card-link-color': semantic['--sanity-color-surface-default-link'],
    '--card-link-fg-color': semantic['--sanity-color-surface-default-link'],
    '--card-accent-fg-color': semantic['--sanity-color-surface-default-accent-fg'],
    '--card-code-bg-color': semantic['--sanity-color-surface-default-code-bg'],
    '--card-code-fg-color': semantic['--sanity-color-surface-default-code-fg'],
    '--card-backdrop-color': semantic['--sanity-color-surface-default-backdrop'],
    '--card-focus-ring-color': semantic['--sanity-color-focus-ring'],
  },
  transparent: {
    '--card-bg-color': semantic['--sanity-color-surface-transparent-bg'],
    '--card-muted-bg-color': semantic['--sanity-color-surface-transparent-muted-bg'],
    '--card-fg-color': semantic['--sanity-color-surface-transparent-fg'],
    '--card-muted-fg-color': semantic['--sanity-color-surface-transparent-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-surface-transparent-muted-fg'],
    '--card-border-color': semantic['--sanity-color-surface-transparent-border'],
    '--card-icon-color': semantic['--sanity-color-surface-transparent-icon'],
    '--card-link-color': semantic['--sanity-color-surface-transparent-link'],
    '--card-link-fg-color': semantic['--sanity-color-surface-transparent-link'],
    '--card-accent-fg-color': semantic['--sanity-color-surface-transparent-accent-fg'],
    '--card-code-bg-color': semantic['--sanity-color-surface-transparent-code-bg'],
    '--card-code-fg-color': semantic['--sanity-color-surface-transparent-code-fg'],
    '--card-backdrop-color': semantic['--sanity-color-surface-transparent-backdrop'],
    '--card-focus-ring-color': semantic['--sanity-color-focus-ring'],
  },
  primary: {
    '--card-bg-color': semantic['--sanity-color-surface-primary-bg'],
    '--card-muted-bg-color': semantic['--sanity-color-surface-primary-muted-bg'],
    '--card-fg-color': semantic['--sanity-color-surface-primary-fg'],
    '--card-muted-fg-color': semantic['--sanity-color-surface-primary-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-surface-primary-muted-fg'],
    '--card-border-color': semantic['--sanity-color-surface-primary-border'],
    '--card-icon-color': semantic['--sanity-color-surface-primary-icon'],
    '--card-link-color': semantic['--sanity-color-surface-primary-link'],
    '--card-link-fg-color': semantic['--sanity-color-surface-primary-link'],
    '--card-accent-fg-color': semantic['--sanity-color-surface-primary-accent-fg'],
    '--card-code-bg-color': semantic['--sanity-color-surface-primary-code-bg'],
    '--card-code-fg-color': semantic['--sanity-color-surface-primary-code-fg'],
    '--card-backdrop-color': semantic['--sanity-color-surface-primary-backdrop'],
    '--card-focus-ring-color': semantic['--sanity-color-focus-ring'],
  },
  positive: {
    '--card-bg-color': semantic['--sanity-color-surface-positive-bg'],
    '--card-muted-bg-color': semantic['--sanity-color-surface-positive-muted-bg'],
    '--card-fg-color': semantic['--sanity-color-surface-positive-fg'],
    '--card-muted-fg-color': semantic['--sanity-color-surface-positive-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-surface-positive-muted-fg'],
    '--card-border-color': semantic['--sanity-color-surface-positive-border'],
    '--card-icon-color': semantic['--sanity-color-surface-positive-icon'],
    '--card-link-color': semantic['--sanity-color-surface-positive-link'],
    '--card-link-fg-color': semantic['--sanity-color-surface-positive-link'],
    '--card-accent-fg-color': semantic['--sanity-color-surface-positive-accent-fg'],
    '--card-code-bg-color': semantic['--sanity-color-surface-positive-code-bg'],
    '--card-code-fg-color': semantic['--sanity-color-surface-positive-code-fg'],
    '--card-backdrop-color': semantic['--sanity-color-surface-positive-backdrop'],
    '--card-focus-ring-color': semantic['--sanity-color-focus-ring'],
  },
  caution: {
    '--card-bg-color': semantic['--sanity-color-surface-caution-bg'],
    '--card-muted-bg-color': semantic['--sanity-color-surface-caution-muted-bg'],
    '--card-fg-color': semantic['--sanity-color-surface-caution-fg'],
    '--card-muted-fg-color': semantic['--sanity-color-surface-caution-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-surface-caution-muted-fg'],
    '--card-border-color': semantic['--sanity-color-surface-caution-border'],
    '--card-icon-color': semantic['--sanity-color-surface-caution-icon'],
    '--card-link-color': semantic['--sanity-color-surface-caution-link'],
    '--card-link-fg-color': semantic['--sanity-color-surface-caution-link'],
    '--card-accent-fg-color': semantic['--sanity-color-surface-caution-accent-fg'],
    '--card-code-bg-color': semantic['--sanity-color-surface-caution-code-bg'],
    '--card-code-fg-color': semantic['--sanity-color-surface-caution-code-fg'],
    '--card-backdrop-color': semantic['--sanity-color-surface-caution-backdrop'],
    '--card-focus-ring-color': semantic['--sanity-color-focus-ring'],
  },
  critical: {
    '--card-bg-color': semantic['--sanity-color-surface-critical-bg'],
    '--card-muted-bg-color': semantic['--sanity-color-surface-critical-muted-bg'],
    '--card-fg-color': semantic['--sanity-color-surface-critical-fg'],
    '--card-muted-fg-color': semantic['--sanity-color-surface-critical-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-surface-critical-muted-fg'],
    '--card-border-color': semantic['--sanity-color-surface-critical-border'],
    '--card-icon-color': semantic['--sanity-color-surface-critical-icon'],
    '--card-link-color': semantic['--sanity-color-surface-critical-link'],
    '--card-link-fg-color': semantic['--sanity-color-surface-critical-link'],
    '--card-accent-fg-color': semantic['--sanity-color-surface-critical-accent-fg'],
    '--card-code-bg-color': semantic['--sanity-color-surface-critical-code-bg'],
    '--card-code-fg-color': semantic['--sanity-color-surface-critical-code-fg'],
    '--card-backdrop-color': semantic['--sanity-color-surface-critical-backdrop'],
    '--card-focus-ring-color': semantic['--sanity-color-focus-ring'],
  },
  suggest: {
    '--card-bg-color': semantic['--sanity-color-surface-suggest-bg'],
    '--card-muted-bg-color': semantic['--sanity-color-surface-suggest-muted-bg'],
    '--card-fg-color': semantic['--sanity-color-surface-suggest-fg'],
    '--card-muted-fg-color': semantic['--sanity-color-surface-suggest-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-surface-suggest-muted-fg'],
    '--card-border-color': semantic['--sanity-color-surface-suggest-border'],
    '--card-icon-color': semantic['--sanity-color-surface-suggest-icon'],
    '--card-link-color': semantic['--sanity-color-surface-suggest-link'],
    '--card-link-fg-color': semantic['--sanity-color-surface-suggest-link'],
    '--card-accent-fg-color': semantic['--sanity-color-surface-suggest-accent-fg'],
    '--card-code-bg-color': semantic['--sanity-color-surface-suggest-code-bg'],
    '--card-code-fg-color': semantic['--sanity-color-surface-suggest-code-fg'],
    '--card-backdrop-color': semantic['--sanity-color-surface-suggest-backdrop'],
    '--card-focus-ring-color': semantic['--sanity-color-focus-ring'],
  },
})

/** Enabled, hovered and pressed colours of an interactive card, per tone. */
export const selectableStyles = stylex.create({
  default: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-selectable-default-enabled-bg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-hovered-bg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-pressed-bg'],
      },
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-selectable-default-enabled-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-hovered-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-pressed-fg'],
      },
    },
    '--card-border-color': {
      'default': semantic['--sanity-color-selectable-default-enabled-border'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-hovered-border'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-pressed-border'],
      },
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-selectable-default-enabled-icon'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-hovered-icon'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-pressed-icon'],
      },
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-selectable-default-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-pressed-muted-fg'],
      },
    },
    '--card-fg-muted-color': {
      'default': semantic['--sanity-color-selectable-default-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-default-pressed-muted-fg'],
      },
    },
  },
  primary: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-selectable-primary-enabled-bg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-hovered-bg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-pressed-bg'],
      },
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-selectable-primary-enabled-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-hovered-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-pressed-fg'],
      },
    },
    '--card-border-color': {
      'default': semantic['--sanity-color-selectable-primary-enabled-border'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-hovered-border'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-pressed-border'],
      },
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-selectable-primary-enabled-icon'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-hovered-icon'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-pressed-icon'],
      },
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-selectable-primary-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-pressed-muted-fg'],
      },
    },
    '--card-fg-muted-color': {
      'default': semantic['--sanity-color-selectable-primary-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-primary-pressed-muted-fg'],
      },
    },
  },
  positive: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-selectable-positive-enabled-bg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-hovered-bg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-pressed-bg'],
      },
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-selectable-positive-enabled-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-hovered-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-pressed-fg'],
      },
    },
    '--card-border-color': {
      'default': semantic['--sanity-color-selectable-positive-enabled-border'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-hovered-border'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-pressed-border'],
      },
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-selectable-positive-enabled-icon'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-hovered-icon'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-pressed-icon'],
      },
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-selectable-positive-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-pressed-muted-fg'],
      },
    },
    '--card-fg-muted-color': {
      'default': semantic['--sanity-color-selectable-positive-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-positive-pressed-muted-fg'],
      },
    },
  },
  caution: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-selectable-caution-enabled-bg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-hovered-bg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-pressed-bg'],
      },
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-selectable-caution-enabled-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-hovered-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-pressed-fg'],
      },
    },
    '--card-border-color': {
      'default': semantic['--sanity-color-selectable-caution-enabled-border'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-hovered-border'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-pressed-border'],
      },
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-selectable-caution-enabled-icon'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-hovered-icon'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-pressed-icon'],
      },
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-selectable-caution-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-pressed-muted-fg'],
      },
    },
    '--card-fg-muted-color': {
      'default': semantic['--sanity-color-selectable-caution-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-pressed-muted-fg'],
      },
    },
  },
  critical: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-selectable-critical-enabled-bg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-hovered-bg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-pressed-bg'],
      },
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-selectable-critical-enabled-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-hovered-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-pressed-fg'],
      },
    },
    '--card-border-color': {
      'default': semantic['--sanity-color-selectable-critical-enabled-border'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-hovered-border'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-pressed-border'],
      },
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-selectable-critical-enabled-icon'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-hovered-icon'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-pressed-icon'],
      },
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-selectable-critical-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-pressed-muted-fg'],
      },
    },
    '--card-fg-muted-color': {
      'default': semantic['--sanity-color-selectable-critical-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-critical-pressed-muted-fg'],
      },
    },
  },
  suggest: {
    '--card-bg-color': {
      'default': semantic['--sanity-color-selectable-suggest-enabled-bg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-hovered-bg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-pressed-bg'],
      },
    },
    '--card-fg-color': {
      'default': semantic['--sanity-color-selectable-suggest-enabled-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-hovered-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-pressed-fg'],
      },
    },
    '--card-border-color': {
      'default': semantic['--sanity-color-selectable-suggest-enabled-border'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-hovered-border'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-pressed-border'],
      },
    },
    '--card-icon-color': {
      'default': semantic['--sanity-color-selectable-suggest-enabled-icon'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-hovered-icon'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-pressed-icon'],
      },
    },
    '--card-muted-fg-color': {
      'default': semantic['--sanity-color-selectable-suggest-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-pressed-muted-fg'],
      },
    },
    '--card-fg-muted-color': {
      'default': semantic['--sanity-color-selectable-suggest-enabled-muted-fg'],
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-hovered-muted-fg'],
      },
      ':active': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-suggest-pressed-muted-fg'],
      },
    },
  },
})

/** Pressed colours of a card, per tone. */
export const pressedStyles = stylex.create({
  default: {
    '--card-bg-color': semantic['--sanity-color-selectable-default-pressed-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-default-pressed-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-default-pressed-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-default-pressed-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-default-pressed-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-default-pressed-muted-fg'],
  },
  primary: {
    '--card-bg-color': semantic['--sanity-color-selectable-primary-pressed-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-primary-pressed-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-primary-pressed-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-primary-pressed-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-primary-pressed-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-primary-pressed-muted-fg'],
  },
  positive: {
    '--card-bg-color': semantic['--sanity-color-selectable-positive-pressed-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-positive-pressed-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-positive-pressed-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-positive-pressed-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-positive-pressed-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-positive-pressed-muted-fg'],
  },
  caution: {
    '--card-bg-color': semantic['--sanity-color-selectable-caution-pressed-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-caution-pressed-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-caution-pressed-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-caution-pressed-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-caution-pressed-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-caution-pressed-muted-fg'],
  },
  critical: {
    '--card-bg-color': semantic['--sanity-color-selectable-critical-pressed-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-critical-pressed-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-critical-pressed-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-critical-pressed-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-critical-pressed-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-critical-pressed-muted-fg'],
  },
  suggest: {
    '--card-bg-color': semantic['--sanity-color-selectable-suggest-pressed-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-suggest-pressed-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-suggest-pressed-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-suggest-pressed-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-suggest-pressed-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-suggest-pressed-muted-fg'],
  },
})

/** Selected colours of a card, per tone. */
export const selectedStyles = stylex.create({
  default: {
    '--card-bg-color': semantic['--sanity-color-selectable-default-selected-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-default-selected-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-default-selected-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-default-selected-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-default-selected-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-default-selected-muted-fg'],
  },
  primary: {
    '--card-bg-color': semantic['--sanity-color-selectable-primary-selected-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-primary-selected-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-primary-selected-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-primary-selected-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-primary-selected-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-primary-selected-muted-fg'],
  },
  positive: {
    '--card-bg-color': semantic['--sanity-color-selectable-positive-selected-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-positive-selected-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-positive-selected-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-positive-selected-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-positive-selected-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-positive-selected-muted-fg'],
  },
  caution: {
    '--card-bg-color': semantic['--sanity-color-selectable-caution-selected-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-caution-selected-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-caution-selected-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-caution-selected-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-caution-selected-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-caution-selected-muted-fg'],
  },
  critical: {
    '--card-bg-color': semantic['--sanity-color-selectable-critical-selected-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-critical-selected-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-critical-selected-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-critical-selected-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-critical-selected-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-critical-selected-muted-fg'],
  },
  suggest: {
    '--card-bg-color': semantic['--sanity-color-selectable-suggest-selected-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-suggest-selected-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-suggest-selected-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-suggest-selected-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-suggest-selected-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-suggest-selected-muted-fg'],
  },
})

/** Disabled colours of a card, per tone. */
export const disabledStyles = stylex.create({
  default: {
    '--card-bg-color': semantic['--sanity-color-selectable-default-disabled-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-default-disabled-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-default-disabled-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-default-disabled-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-default-disabled-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-default-disabled-muted-fg'],
  },
  primary: {
    '--card-bg-color': semantic['--sanity-color-selectable-primary-disabled-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-primary-disabled-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-primary-disabled-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-primary-disabled-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-primary-disabled-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-primary-disabled-muted-fg'],
  },
  positive: {
    '--card-bg-color': semantic['--sanity-color-selectable-positive-disabled-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-positive-disabled-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-positive-disabled-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-positive-disabled-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-positive-disabled-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-positive-disabled-muted-fg'],
  },
  caution: {
    '--card-bg-color': semantic['--sanity-color-selectable-caution-disabled-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-caution-disabled-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-caution-disabled-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-caution-disabled-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-caution-disabled-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-caution-disabled-muted-fg'],
  },
  critical: {
    '--card-bg-color': semantic['--sanity-color-selectable-critical-disabled-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-critical-disabled-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-critical-disabled-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-critical-disabled-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-critical-disabled-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-critical-disabled-muted-fg'],
  },
  suggest: {
    '--card-bg-color': semantic['--sanity-color-selectable-suggest-disabled-bg'],
    '--card-fg-color': semantic['--sanity-color-selectable-suggest-disabled-fg'],
    '--card-border-color': semantic['--sanity-color-selectable-suggest-disabled-border'],
    '--card-icon-color': semantic['--sanity-color-selectable-suggest-disabled-icon'],
    '--card-muted-fg-color': semantic['--sanity-color-selectable-suggest-disabled-muted-fg'],
    '--card-fg-muted-color': semantic['--sanity-color-selectable-suggest-disabled-muted-fg'],
  },
})

/** Padding of one side, by v4 space index. */
export const paddingTopStyles = stylex.create({
  s0: {paddingTop: primitives['--sanity-space-0']},
  s1: {paddingTop: primitives['--sanity-space-1']},
  s2: {paddingTop: primitives['--sanity-space-2']},
  s3: {paddingTop: primitives['--sanity-space-3']},
  s4: {paddingTop: primitives['--sanity-space-4']},
  s5: {paddingTop: primitives['--sanity-space-5']},
  s6: {paddingTop: primitives['--sanity-space-6']},
  s7: {paddingTop: primitives['--sanity-space-7']},
  s8: {paddingTop: primitives['--sanity-space-8']},
  s9: {paddingTop: primitives['--sanity-space-9']},
})

export const paddingRightStyles = stylex.create({
  s0: {paddingRight: primitives['--sanity-space-0']},
  s1: {paddingRight: primitives['--sanity-space-1']},
  s2: {paddingRight: primitives['--sanity-space-2']},
  s3: {paddingRight: primitives['--sanity-space-3']},
  s4: {paddingRight: primitives['--sanity-space-4']},
  s5: {paddingRight: primitives['--sanity-space-5']},
  s6: {paddingRight: primitives['--sanity-space-6']},
  s7: {paddingRight: primitives['--sanity-space-7']},
  s8: {paddingRight: primitives['--sanity-space-8']},
  s9: {paddingRight: primitives['--sanity-space-9']},
})

export const paddingBottomStyles = stylex.create({
  s0: {paddingBottom: primitives['--sanity-space-0']},
  s1: {paddingBottom: primitives['--sanity-space-1']},
  s2: {paddingBottom: primitives['--sanity-space-2']},
  s3: {paddingBottom: primitives['--sanity-space-3']},
  s4: {paddingBottom: primitives['--sanity-space-4']},
  s5: {paddingBottom: primitives['--sanity-space-5']},
  s6: {paddingBottom: primitives['--sanity-space-6']},
  s7: {paddingBottom: primitives['--sanity-space-7']},
  s8: {paddingBottom: primitives['--sanity-space-8']},
  s9: {paddingBottom: primitives['--sanity-space-9']},
})

export const paddingLeftStyles = stylex.create({
  s0: {paddingLeft: primitives['--sanity-space-0']},
  s1: {paddingLeft: primitives['--sanity-space-1']},
  s2: {paddingLeft: primitives['--sanity-space-2']},
  s3: {paddingLeft: primitives['--sanity-space-3']},
  s4: {paddingLeft: primitives['--sanity-space-4']},
  s5: {paddingLeft: primitives['--sanity-space-5']},
  s6: {paddingLeft: primitives['--sanity-space-6']},
  s7: {paddingLeft: primitives['--sanity-space-7']},
  s8: {paddingLeft: primitives['--sanity-space-8']},
  s9: {paddingLeft: primitives['--sanity-space-9']},
})

/** Border radius by v4 radius index. */
export const radiusStyles = stylex.create({
  r0: {borderRadius: primitives['--sanity-radius-0']},
  r1: {borderRadius: primitives['--sanity-radius-1']},
  r2: {borderRadius: primitives['--sanity-radius-2']},
  r3: {borderRadius: primitives['--sanity-radius-3']},
  r4: {borderRadius: primitives['--sanity-radius-4']},
  r5: {borderRadius: primitives['--sanity-radius-5']},
  r6: {borderRadius: primitives['--sanity-radius-6']},
})

/**
 * Elevation by v4 shadow index. The shadow goes through `--card-elevation`, so the focus ring
 * (`StudioCard`) can draw on top of it instead of replacing it.
 */
export const shadowStyles = stylex.create({
  e1: {'--card-elevation': semantic['--sanity-elevation-1'], 'boxShadow': 'var(--card-elevation)'},
  e2: {'--card-elevation': semantic['--sanity-elevation-2'], 'boxShadow': 'var(--card-elevation)'},
  e3: {'--card-elevation': semantic['--sanity-elevation-3'], 'boxShadow': 'var(--card-elevation)'},
  e4: {'--card-elevation': semantic['--sanity-elevation-4'], 'boxShadow': 'var(--card-elevation)'},
  e5: {'--card-elevation': semantic['--sanity-elevation-5'], 'boxShadow': 'var(--card-elevation)'},
})
