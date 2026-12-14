import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const BORDER = 'var(--pte-inline-border, var(--card-border-color))'

export const styles = stylex.create({
  root: {
    lineHeight: 0,
    borderRadius: primitives['--sanity-radius-2'],
    padding: '2px',
    boxShadow: `inset 0 0 0 1px ${BORDER}`,
    height: 'calc(1em - 1px)',
    cursor: 'default',
    display: 'inline-flex',
    alignItems: 'center',
    verticalAlign: 'text-bottom',
    marginInline: '2px',
  },
  focusedBorder: {
    '--pte-inline-border': semantic['--sanity-color-selectable-primary-selected-border'],
  },
  focused: {
    color: semantic['--sanity-color-selectable-primary-pressed-fg'],
  },
  selected: {
    backgroundColor: semantic['--sanity-color-selectable-primary-pressed-bg'],
  },
  hoverDefault: {
    '--pte-inline-border': {
      'default': null,
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-input-default-hovered-border'],
      },
    },
  },
  markers: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-purple-50']}, ${primitives['--sanity-palette-purple-950']})`,
  },
  warning: {
    backgroundColor: semantic['--sanity-color-selectable-caution-hovered-bg'],
  },
  warningHover: {
    '--pte-inline-border': {
      'default': null,
      ':hover': {
        'default': null,
        '@media (hover: hover)': semantic['--sanity-color-selectable-caution-hovered-border'],
      },
    },
  },
  hoverDefaultInvalid: {
    '--pte-inline-border': {
      'default': semantic['--sanity-color-input-invalid-enabled-border'],
      ':hover': {
        'default': semantic['--sanity-color-input-invalid-enabled-border'],
        '@media (hover: hover)': semantic['--sanity-color-input-default-hovered-border'],
      },
    },
  },
  invalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
  },
  invalidHover: {
    '--pte-inline-border': {
      'default': semantic['--sanity-color-input-invalid-enabled-border'],
      ':hover': {
        'default': semantic['--sanity-color-input-invalid-enabled-border'],
        '@media (hover: hover)': semantic['--sanity-color-input-invalid-hovered-border'],
      },
    },
  },
  preview: {
    display: 'block',
    maxWidth: 'calc(5em + 80px)',
    position: 'relative',
  },
  tooltipBox: {
    minHeight: 0,
    minWidth: 0,
    maxWidth: '250px',
  },
})
