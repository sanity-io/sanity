import {css} from '#styled-system/css'

export const root = css({
  flex: 1,
  minWidth: 0,
  display: 'block',
  position: 'relative',
})

/**
 * The editable element of the string input, which `representation` paints behind. It follows the
 * look of `@sanity/ui` 5's text input.
 */
export const input = css({
  'appearance': 'none',
  'background': 'none',
  'border': 0,
  'borderRadius': 0,
  'outline': 'none',
  'width': '100%',
  'boxSizing': 'border-box',
  'font': 'var(--sui-form-element-text)',
  'margin': 0,
  'position': 'relative',
  'zIndex': 1,
  'alignItems': 'center',
  'padding': 'calc(var(--sui-space-2) + 1px) var(--sui-space-2)',
  'color': 'var(--input-fg-color)',

  '&:not([hidden])': {
    display: 'flex',
  },

  '--input-fg-color': 'var(--sanity-color-input-default-enabled-fg)',
  '--input-placeholder-color': 'var(--sanity-color-input-default-enabled-placeholder)',

  '&:invalid': {
    '--input-fg-color': 'var(--sanity-color-input-invalid-enabled-fg)',
    '--input-placeholder-color': 'var(--sanity-color-input-invalid-enabled-placeholder)',
  },

  '&[data-read-only="true"]': {
    '--input-fg-color': 'var(--sanity-color-input-default-read-only-fg)',
    '--input-placeholder-color': 'var(--sanity-color-input-default-read-only-placeholder)',
  },

  // A text value's line breaks show as lines, and long lines wrap
  '&[data-multiline]': {
    alignItems: 'flex-start',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
})

export const placeholder = css({
  padding: 'calc(var(--sui-space-2) + 1px) var(--sui-space-2)',
})

/**
 * Draws the background and the border of the input, behind it. It is the sibling after the
 * editable element, and takes its look from that element's state.
 */
export const representation = css({
  '--input-box-shadow': 'none',
  '--card-bg-color': 'var(--sanity-color-input-default-enabled-bg)',
  '--card-fg-color': 'var(--sanity-color-input-default-enabled-fg)',

  'position': 'absolute',
  'top': 0,
  'left': 0,
  'right': 0,
  'bottom': 0,
  'display': 'block',
  'pointerEvents': 'none',
  'zIndex': 0,
  'borderRadius': 'var(--sui-radius-2)',
  'backgroundColor': 'var(--card-bg-color)',
  'boxShadow': 'var(--input-box-shadow)',

  /* enabled */
  '*:not(:disabled) + &': {
    '&[data-border]': {
      '--input-box-shadow': 'inset 0 0 0 1px var(--sanity-color-input-default-enabled-border)',
    },
  },

  /* invalid */
  '*:not(:disabled).invalid + &': {
    '--card-bg-color': 'var(--sanity-color-input-invalid-enabled-bg)',
    '--card-fg-color': 'var(--sanity-color-input-invalid-enabled-fg)',

    '&[data-border]': {
      '--input-box-shadow': 'inset 0 0 0 1px var(--sanity-color-input-invalid-enabled-border)',
    },
  },

  /* focused */
  '*:not(:disabled):focus + &': {
    '&&[data-border]': {
      '--input-box-shadow':
        'inset 0 0 0 1px var(--card-focus-ring-color), inset 0 0 0 1px var(--sanity-color-input-default-enabled-border)',
    },
    '&&:not([data-border])': {
      '--input-box-shadow': 'inset 0 0 0 1px var(--card-focus-ring-color)',
    },
  },

  /* readOnly */
  '*:not(.invalid)[data-read-only="true"] + &': {
    '--card-bg-color': 'var(--sanity-color-input-default-read-only-bg)',
    '--card-fg-color': 'var(--sanity-color-input-default-read-only-fg)',
  },
  '*.invalid[data-read-only="true"] + &': {
    '--card-bg-color': 'var(--sanity-color-input-invalid-read-only-bg)',
    '--card-fg-color': 'var(--sanity-color-input-invalid-read-only-fg)',
  },

  /* hovered */
  '@media (hover: hover)': {
    '*:not([data-read-only="true"]):not(.invalid):hover + &': {
      '--card-bg-color': 'var(--sanity-color-input-default-hovered-bg)',
      '--card-fg-color': 'var(--sanity-color-input-default-hovered-fg)',
    },
    '*.invalid:not([data-read-only="true"]):hover + &': {
      '--card-bg-color': 'var(--sanity-color-input-invalid-hovered-bg)',
      '--card-fg-color': 'var(--sanity-color-input-invalid-hovered-fg)',
    },
    '*:not([data-read-only="true"]):not(.invalid):not(:focus):hover + &': {
      '&[data-border]': {
        '--input-box-shadow': 'inset 0 0 0 1px var(--sanity-color-input-default-hovered-border)',
      },
    },
    '*.invalid:not([data-read-only="true"]):not(:focus):hover + &': {
      '&[data-border]': {
        '--input-box-shadow': 'inset 0 0 0 1px var(--sanity-color-input-invalid-hovered-border)',
      },
    },
  },
})
