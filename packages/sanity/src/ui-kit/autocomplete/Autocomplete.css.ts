import {css, keyframes} from '#styled-system/css'

const spin = keyframes({
  from: {transform: 'rotate(0deg)'},
  to: {transform: 'rotate(360deg)'},
})

/** The root of an autocomplete: the field, and the popup when it renders in place */
export const autocompleteRoot = css({
  position: 'relative',
  display: 'block',
  boxSizing: 'border-box',
})

/**
 * The field: a text input with its icons and buttons, painted with the theme's input colors
 * (`colors.input.*`, as a text input is). The state selects the colors, `autocompleteFontSize` the
 * text size (the `fontSize` prop). The padding of the field is a prop of the props engine.
 */
export const autocompleteField = css({
  'display': 'flex',
  'alignItems': 'center',
  'boxSizing': 'border-box',
  'position': 'relative',
  'width': '100%',
  'minWidth': '0',
  'backgroundColor': 'var(--input-bg)',
  'color': 'var(--input-fg)',
  'fontFamily': '{fonts.sans}',
  'boxShadow': 'inset 0 0 0 1px var(--input-border)',
  '&[data-border=false]': {
    boxShadow: 'none',
  },
  '--input-bg': '{colors.input.default.enabled.bg}',
  '--input-fg': '{colors.input.default.enabled.fg}',
  '--input-border': '{colors.input.default.enabled.border}',
  '--input-placeholder': '{colors.input.default.enabled.placeholder}',
  '--input-muted-bg': '{colors.input.default.enabled.muted-bg}',
  '@media (hover: hover)': {
    '&:hover:not([data-disabled]):not([data-readonly]):not([data-invalid])': {
      '--input-bg': '{colors.input.default.hovered.bg}',
      '--input-fg': '{colors.input.default.hovered.fg}',
      '--input-border': '{colors.input.default.hovered.border}',
      '--input-placeholder': '{colors.input.default.hovered.placeholder}',
    },
    '&[data-invalid]:hover:not([data-disabled]):not([data-readonly])': {
      '--input-bg': '{colors.input.invalid.hovered.bg}',
      '--input-fg': '{colors.input.invalid.hovered.fg}',
      '--input-border': '{colors.input.invalid.hovered.border}',
      '--input-placeholder': '{colors.input.invalid.hovered.placeholder}',
    },
  },
  '&[data-readonly]': {
    '--input-bg': '{colors.input.default.read-only.bg}',
    '--input-fg': '{colors.input.default.read-only.fg}',
    '--input-border': '{colors.input.default.read-only.border}',
    '--input-placeholder': '{colors.input.default.read-only.placeholder}',
  },
  '&[data-disabled]': {
    '--input-bg': '{colors.input.default.disabled.bg}',
    '--input-fg': '{colors.input.default.disabled.fg}',
    '--input-border': '{colors.input.default.disabled.border}',
    '--input-placeholder': '{colors.input.default.disabled.placeholder}',
  },
  '&[data-invalid]': {
    '--input-bg': '{colors.input.invalid.enabled.bg}',
    '--input-fg': '{colors.input.invalid.enabled.fg}',
    '--input-border': '{colors.input.invalid.enabled.border}',
    '--input-placeholder': '{colors.input.invalid.enabled.placeholder}',
    '--input-muted-bg': '{colors.input.invalid.enabled.muted-bg}',
  },
  '&[data-invalid][data-readonly]': {
    '--input-bg': '{colors.input.invalid.read-only.bg}',
    '--input-fg': '{colors.input.invalid.read-only.fg}',
    '--input-border': '{colors.input.invalid.read-only.border}',
    '--input-placeholder': '{colors.input.invalid.read-only.placeholder}',
  },
  '&[data-invalid][data-disabled]': {
    '--input-bg': '{colors.input.invalid.disabled.bg}',
    '--input-fg': '{colors.input.invalid.disabled.fg}',
    '--input-border': '{colors.input.invalid.disabled.border}',
    '--input-placeholder': '{colors.input.invalid.disabled.placeholder}',
  },
  '&:focus-within:not([data-disabled])': {
    boxShadow: 'inset 0 0 0 1px {colors.focus-ring}, 0 0 0 1px {colors.focus-ring}',
  },
})

/** The `<input>` itself. The size and the trim come from the field's `autocompleteFontSize` class */
export const autocompleteInput = css({
  'appearance': 'none',
  'boxSizing': 'border-box',
  'flex': '1',
  'minWidth': '0',
  'width': '100%',
  'margin': '0',
  'paddingTop': 'calc(var(--input-padding) - var(--input-ascender))',
  'paddingBottom': 'calc(var(--input-padding) - var(--input-descender))',
  'paddingLeft': 'var(--input-padding)',
  'paddingRight': 'var(--input-padding)',
  'border': '0',
  'borderRadius': '0',
  'outline': 'none',
  'background': 'transparent',
  'color': 'inherit',
  'font': 'inherit',
  'textOverflow': 'ellipsis',
  '&::placeholder': {
    color: 'var(--input-placeholder)',
    opacity: '1',
  },
  '&:disabled': {
    cursor: 'not-allowed',
  },
})

/** Icons and the loading spinner beside the input */
export const autocompleteIcon = css({
  display: 'block',
  flexShrink: '0',
  color: 'var(--input-fg)',
})

/** The box around an icon button at the end of the field: as high as the button and its padding */
export const autocompleteButtonBox = css({display: 'flex'})

export const autocompleteAffix = css({
  display: 'flex',
  alignItems: 'center',
  flexShrink: '0',
})

export const autocompleteSpinner = css({
  'animation': `${spin} 1s linear infinite`,
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
})

/** The box around the options in the popup; the list inside takes the gap */
export const autocompleteResults = css({
  boxSizing: 'border-box',
  outline: 'none',
})

export const autocompleteList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '{spacing.1}',
  listStyle: 'none',
  margin: '0',
  padding: '0',
})

export const autocompleteOption = css({
  display: 'block',
  margin: '0',
  padding: '0',
  outline: 'none',
})

/** The option an autocomplete renders when `renderOption` is not given */
export const autocompleteDefaultOption = css({
  display: 'block',
  boxSizing: 'border-box',
  width: '100%',
  backgroundColor: 'var(--card-bg-color)',
  color: 'var(--card-fg-color)',
  textAlign: 'left',
  fontFamily: '{fonts.sans}',
})
