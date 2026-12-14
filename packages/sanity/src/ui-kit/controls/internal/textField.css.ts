import {css} from '#styled-system/css'

/** The row of a text field: optional prefix, the field, optional suffix */
export const fieldRow = css({alignItems: 'center', display: 'flex'})

/** Wraps the input and its presentation, which is stacked behind it */
export const fieldBox = css({display: 'block', flex: 1, minWidth: 0, position: 'relative'})

/**
 * The native `input` or `textarea` of a text field. Padding is `padding - ascender` at the top and
 * `padding - descender` at the bottom, like `@sanity/ui` v4, so the text sits on the grid.
 * `fieldInputIconLeft` and `fieldInputIconRight` add room for an icon.
 */
export const fieldInput = css({
  '--input-fg-color': '{colors.input.default.enabled.fg}',
  '--input-placeholder-color': '{colors.input.default.enabled.placeholder}',
  'appearance': 'none',
  'background': 'none',
  'border': 0,
  'borderRadius': 0,
  'boxSizing': 'border-box',
  'color': 'var(--input-fg-color)',
  'display': 'block',
  'fontFamily': '{fonts.sans}',
  'margin': 0,
  'outline': 'none',
  'paddingBottom': 'calc(var(--input-padding) - var(--input-descender))',
  'paddingTop': 'calc(var(--input-padding) - var(--input-ascender))',
  'position': 'relative',
  'width': '100%',
  'zIndex': 1,
  '&::placeholder': {color: 'var(--input-placeholder-color)'},
  '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active':
    {
      WebkitTextFillColor: 'var(--input-fg-color)',
      transition: 'background-color 5000s',
      transitionDelay: '86400s',
    },
  '&:read-only': {
    '--input-fg-color': '{colors.input.default.read-only.fg}',
    '--input-placeholder-color': '{colors.input.default.read-only.placeholder}',
  },
  '&:invalid': {
    '--input-fg-color': '{colors.input.invalid.enabled.fg}',
    '--input-placeholder-color': '{colors.input.invalid.enabled.placeholder}',
  },
  '&:invalid:read-only': {
    '--input-fg-color': '{colors.input.invalid.read-only.fg}',
    '--input-placeholder-color': '{colors.input.invalid.read-only.placeholder}',
  },
  '&:disabled:read-only': {
    '--input-fg-color': '{colors.input.default.disabled.fg}',
    '--input-placeholder-color': '{colors.input.default.disabled.placeholder}',
  },
  '&:disabled:read-only:invalid': {
    '--input-fg-color': '{colors.input.invalid.disabled.fg}',
    '--input-placeholder-color': '{colors.input.invalid.disabled.placeholder}',
  },
})

export const fieldInputPaddingLeft = css({paddingLeft: 'var(--input-padding)'})
export const fieldInputPaddingRight = css({paddingRight: 'var(--input-padding)'})
export const fieldInputIconLeft = css({
  paddingLeft: 'calc(var(--input-padding) + var(--input-em) + var(--input-gap))',
})
export const fieldInputIconRight = css({
  paddingRight: 'calc(var(--input-padding) + var(--input-em) + var(--input-gap))',
})

export const fieldResize = {
  none: css({resize: 'none'}),
  vertical: css({resize: 'vertical'}),
  horizontal: css({resize: 'horizontal'}),
  both: css({resize: 'both'}),
} as const

/**
 * The look of a text field: background, border and focus ring, drawn by a sibling after the input
 * so the input's state (`:focus`, `:invalid`, `:disabled`, …) selects the colors. It sits behind
 * the input and passes pointer events through. Selectors are ordered by specificity.
 */
export const fieldPresentation = css({
  '--input-box-shadow': 'none',
  '--card-bg-color': '{colors.input.default.enabled.bg}',
  '--card-fg-color': '{colors.input.default.enabled.fg}',
  'backgroundColor': 'var(--card-bg-color)',
  'bottom': 0,
  'boxShadow': 'var(--input-box-shadow)',
  'display': 'block',
  'left': 0,
  'pointerEvents': 'none',
  'position': 'absolute',
  'right': 0,
  'top': 0,
  'zIndex': 0,

  '*:not(:disabled) + &': {
    '&[data-border]': {
      '--input-box-shadow':
        'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',
    },
  },
  '*:not(:disabled):invalid + &': {
    '--card-bg-color': '{colors.input.invalid.enabled.bg}',
    '--card-fg-color': '{colors.input.invalid.enabled.fg}',
    '&[data-border]': {
      '--input-box-shadow':
        'inset 0 0 0 {sizes.size.border-width} {colors.input.invalid.enabled.border}',
    },
  },
  '*:not(:invalid):disabled + &': {
    '--card-bg-color': '{colors.input.default.disabled.bg}',
    '--card-fg-color': '{colors.input.default.disabled.fg}',
    '--card-icon-color': '{colors.input.default.disabled.fg}',
    '&[data-border]': {
      '--input-box-shadow':
        'inset 0 0 0 {sizes.size.border-width} {colors.input.default.disabled.border}',
    },
  },
  '*:invalid:disabled + &': {
    '--card-bg-color': '{colors.input.invalid.disabled.bg}',
    '--card-fg-color': '{colors.input.invalid.disabled.fg}',
    '--card-icon-color': '{colors.input.invalid.disabled.fg}',
    '&[data-border]': {
      '--input-box-shadow':
        'inset 0 0 0 {sizes.size.border-width} {colors.input.invalid.disabled.border}',
    },
  },
  '*:not(:invalid):not(:disabled):read-only + &': {
    '--card-bg-color': '{colors.input.default.read-only.bg}',
    '--card-fg-color': '{colors.input.default.read-only.fg}',
  },
  '*:invalid:not(:disabled):read-only + &': {
    '--card-bg-color': '{colors.input.invalid.read-only.bg}',
    '--card-fg-color': '{colors.input.invalid.read-only.fg}',
  },
  '*:not(:disabled):not(:read-only):not(:invalid):hover + &': {
    '@media (hover: hover)': {
      '--card-bg-color': '{colors.input.default.hovered.bg}',
      '--card-fg-color': '{colors.input.default.hovered.fg}',
    },
  },
  '*:invalid:not(:disabled):not(:read-only):hover + &': {
    '@media (hover: hover)': {
      '--card-bg-color': '{colors.input.invalid.hovered.bg}',
      '--card-fg-color': '{colors.input.invalid.hovered.fg}',
    },
  },
  '*:not(:disabled):not(:read-only):not(:invalid):not(:focus):hover + &': {
    '&[data-border]': {
      '@media (hover: hover)': {
        '--input-box-shadow':
          'inset 0 0 0 {sizes.size.border-width} {colors.input.default.hovered.border}',
      },
    },
  },
  '*:invalid:not(:disabled):not(:read-only):not(:focus):hover + &': {
    '&[data-border]': {
      '@media (hover: hover)': {
        '--input-box-shadow':
          'inset 0 0 0 {sizes.size.border-width} {colors.input.invalid.hovered.border}',
      },
    },
  },
  '*:not(:disabled):focus + &&': {
    '&[data-border]:not([data-no-focus-ring])': {
      '--input-box-shadow':
        'inset 0 0 0 {sizes.focus-ring.width} {colors.focus-ring}, inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',
    },
    '&:not([data-border]):not([data-no-focus-ring])': {
      '--input-box-shadow': 'inset 0 0 0 {sizes.focus-ring.width} {colors.focus-ring}',
    },
  },
})

/** Square off the side of the presentation that touches a prefix or suffix */
export const fieldPresentationAfterPrefix = css({
  borderBottomLeftRadius: 0,
  borderTopLeftRadius: 0,
})
export const fieldPresentationBeforeSuffix = css({
  borderBottomRightRadius: 0,
  borderTopRightRadius: 0,
})

/** The icon boxes laid over the presentation */
export const fieldIconLeft = css({left: 0, position: 'absolute', top: 0})
export const fieldIconRight = css({position: 'absolute', right: 0, top: 0})
export const fieldIconBox = css({boxSizing: 'border-box', padding: 'var(--input-padding)'})

/** The clear button laid over the right end of the field */
export const fieldClearBox = css({position: 'absolute', right: 0, top: 0, zIndex: 2})
export const fieldClearButton = css({'&:not([hidden])': {display: 'block'}})

export const fieldAffix = css({
  'backgroundColor': 'var(--card-bg-color)',
  'boxSizing': 'border-box',
  'color': 'var(--card-fg-color)',
  '& > span': {display: 'block', margin: '-1px'},
})
export const fieldPrefix = css({
  borderBottom: '{sizes.size.border-width} solid var(--card-border-color)',
  borderLeft: '{sizes.size.border-width} solid var(--card-border-color)',
  borderTop: '{sizes.size.border-width} solid var(--card-border-color)',
  borderBottomRightRadius: 0,
  borderTopRightRadius: 0,
})
export const fieldSuffix = css({
  borderBottom: '{sizes.size.border-width} solid var(--card-border-color)',
  borderRight: '{sizes.size.border-width} solid var(--card-border-color)',
  borderTop: '{sizes.size.border-width} solid var(--card-border-color)',
  borderBottomLeftRadius: 0,
  borderTopLeftRadius: 0,
})
