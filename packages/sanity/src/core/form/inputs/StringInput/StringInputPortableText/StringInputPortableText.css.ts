import {css} from '#styled-system/css'

export const root = css({
  flex: 1,
  minWidth: 0,
  display: 'block',
  position: 'relative',
})

/**
 * The editable of the string input. Heavily based on the styling of the text input of the kit: the
 * editable is a `div`, so the read-only and invalid states come from attributes and the `invalid`
 * class, not from pseudo-classes. The padding and font size are `padding` 3 and text size 2.
 */
export const input = css({
  'appearance': 'none',
  'background': 'none',
  'border': 0,
  'borderRadius': 0,
  'outline': 'none',
  'width': '100%',
  'boxSizing': 'border-box',
  'fontFamily': '{fonts.sans}',
  'fontWeight': '{fontWeights.text.regular}',
  'fontSize': '{fontSizes.text.2}',
  'lineHeight': '{lineHeights.text.2}',
  'paddingTop': 'calc({spacing.3} - {sizes.font.text.2.ascender})',
  'paddingRight': '{spacing.3}',
  'paddingBottom': 'calc({spacing.3} - {sizes.font.text.2.descender})',
  'paddingLeft': '{spacing.3}',
  'margin': 0,
  'position': 'relative',
  'zIndex': 1,
  'display': 'block',
  'alignItems': 'center',

  '&:not([hidden])': {
    display: 'flex',
  },

  /* NOTE: This is a hack to disable Chrome’s autofill styles */
  '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active':
    {
      WebkitTextFillColor: 'var(--input-fg-color)',
      transition: 'background-color 5000s',
      transitionDelay: '86400s',
    },

  '&[data-as="textarea"]': {
    resize: 'none',
  },

  'color': 'var(--input-fg-color)',

  '&::placeholder': {
    color: 'var(--input-placeholder-color)',
  },

  '--input-fg-color': '{colors.input.default.enabled.fg}',
  '--input-placeholder-color': '{colors.input.default.enabled.placeholder}',

  /* invalid */
  '&.invalid': {
    '--input-fg-color': '{colors.input.invalid.enabled.fg}',
    '--input-placeholder-color': '{colors.input.invalid.enabled.placeholder}',
  },

  /* readOnly */
  '&[data-read-only="true"]': {
    '--input-fg-color': '{colors.input.default.read-only.fg}',
    '--input-placeholder-color': '{colors.input.default.read-only.placeholder}',
  },
})

/* A text value's line breaks show as lines, and long lines wrap */
export const inputMultiline = css({
  '&[data-multiline]': {
    alignItems: 'flex-start',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
})

/** The placeholder that renders the deleted diff segment of a value that was deleted entirely */
export const placeholder = css({
  paddingTop: 'calc({spacing.3} - {sizes.font.text.2.ascender})',
  paddingRight: '{spacing.3}',
  paddingBottom: 'calc({spacing.3} - {sizes.font.text.2.descender})',
  paddingLeft: '{spacing.3}',
})

/**
 * The background, border and focus ring of the input, drawn by a sibling after the editable so the
 * editable's state selects the colours.
 */
export const representation = css({
  '--input-box-shadow': 'none',
  '--card-bg-color': '{colors.input.default.enabled.bg}',
  '--card-fg-color': '{colors.input.default.enabled.fg}',

  'position': 'absolute',
  'top': 0,
  'left': 0,
  'right': 0,
  'bottom': 0,
  'display': 'block',
  'pointerEvents': 'none',
  'zIndex': 0,
  'borderRadius': '{radii.2}',
  'backgroundColor': 'var(--card-bg-color)',
  'boxShadow': 'var(--input-box-shadow)',

  /* enabled */
  '*:not(:disabled) + &': {
    '&[data-border]': {
      '--input-box-shadow':
        'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',
    },
  },

  /* invalid */
  '*:not(:disabled).invalid + &': {
    '--card-bg-color': '{colors.input.invalid.enabled.bg}',
    '--card-fg-color': '{colors.input.invalid.enabled.fg}',

    '&[data-border]': {
      '--input-box-shadow':
        'inset 0 0 0 {sizes.size.border-width} {colors.input.invalid.enabled.border}',
    },
  },

  /* focused */
  '*:not(:disabled):focus + &': {
    '&[data-border]': {
      '--input-box-shadow':
        'inset 0 0 0 max(0px, calc({spacing.focus-ring.offset} * -1)) var(--card-focus-ring-color), inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}, 0 0 0 max(0px, {spacing.focus-ring.offset}) var(--card-bg-color), 0 0 0 max(0px, calc({spacing.focus-ring.offset} + {sizes.focus-ring.width})) var(--card-focus-ring-color)',
    },

    '&:not([data-border])': {
      '--input-box-shadow':
        'inset 0 0 0 max(0px, calc({spacing.focus-ring.offset} * -1)) var(--card-focus-ring-color), 0 0 0 max(0px, {spacing.focus-ring.offset}) var(--card-bg-color), 0 0 0 max(0px, calc({spacing.focus-ring.offset} + {sizes.focus-ring.width})) var(--card-focus-ring-color)',
    },
  },

  /* readOnly */
  '*:not(.invalid)[data-read-only="true"] + &': {
    '--card-bg-color': '{colors.input.default.read-only.bg}',
    '--card-fg-color': '{colors.input.default.read-only.fg}',
  },

  '*.invalid[data-read-only="true"] + &': {
    '--card-bg-color': '{colors.input.invalid.read-only.bg}',
    '--card-fg-color': '{colors.input.invalid.read-only.fg}',
  },

  /* hovered */
  '@media (hover: hover)': {
    '*:not(:disabled):not([data-read-only="true"]):not(.invalid):hover + &': {
      '--card-bg-color': '{colors.input.default.hovered.bg}',
      '--card-fg-color': '{colors.input.default.hovered.fg}',
    },

    '*.invalid:not(:disabled):not([data-read-only="true"]):hover + &': {
      '--card-bg-color': '{colors.input.invalid.hovered.bg}',
      '--card-fg-color': '{colors.input.invalid.hovered.fg}',
    },

    '*:not(:disabled):not([data-read-only="true"]):not(.invalid):not(:focus):hover + &': {
      '&[data-border]': {
        '--input-box-shadow':
          'inset 0 0 0 {sizes.size.border-width} {colors.input.default.hovered.border}',
      },
    },

    '*.invalid:not(:disabled):not([data-read-only="true"]):not(:focus):hover + &': {
      '&[data-border]': {
        '--input-box-shadow':
          'inset 0 0 0 {sizes.size.border-width} {colors.input.invalid.hovered.border}',
      },
    },
  },
})
