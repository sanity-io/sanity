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
 * (`colors.input.*`, as a text input is). The state selects the colors, `data-size` the text size
 * (the `fontSize` prop). The padding of the field is a prop of the props engine.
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
  '&[data-size="0"]': {
    '& [data-ui=AutocompleteInput]': {
      fontSize: '{fontSizes.text.0}',
      lineHeight: '{lineHeights.text.0}',
      letterSpacing: '{letterSpacings.text.0}',
      // Trims the line to the cap height, as the text of the kit is trimmed
      marginBlock: 'calc(-0.5 * ({sizes.font.text.0.ascender} + {sizes.font.text.0.descender}))',
    },
  },
  '&[data-size="1"]': {
    '& [data-ui=AutocompleteInput]': {
      fontSize: '{fontSizes.text.1}',
      lineHeight: '{lineHeights.text.1}',
      letterSpacing: '{letterSpacings.text.1}',
      // Trims the line to the cap height, as the text of the kit is trimmed
      marginBlock: 'calc(-0.5 * ({sizes.font.text.1.ascender} + {sizes.font.text.1.descender}))',
    },
  },
  '&[data-size="2"]': {
    '& [data-ui=AutocompleteInput]': {
      fontSize: '{fontSizes.text.2}',
      lineHeight: '{lineHeights.text.2}',
      letterSpacing: '{letterSpacings.text.2}',
      // Trims the line to the cap height, as the text of the kit is trimmed
      marginBlock: 'calc(-0.5 * ({sizes.font.text.2.ascender} + {sizes.font.text.2.descender}))',
    },
  },
  '&[data-size="3"]': {
    '& [data-ui=AutocompleteInput]': {
      fontSize: '{fontSizes.text.3}',
      lineHeight: '{lineHeights.text.3}',
      letterSpacing: '{letterSpacings.text.3}',
      // Trims the line to the cap height, as the text of the kit is trimmed
      marginBlock: 'calc(-0.5 * ({sizes.font.text.3.ascender} + {sizes.font.text.3.descender}))',
    },
  },
  '&[data-size="4"]': {
    '& [data-ui=AutocompleteInput]': {
      fontSize: '{fontSizes.text.4}',
      lineHeight: '{lineHeights.text.4}',
      letterSpacing: '{letterSpacings.text.4}',
      // Trims the line to the cap height, as the text of the kit is trimmed
      marginBlock: 'calc(-0.5 * ({sizes.font.text.4.ascender} + {sizes.font.text.4.descender}))',
    },
  },
})

/** The `<input>` itself. The size and the trim come from the field's `data-size` */
export const autocompleteInput = css({
  'appearance': 'none',
  'boxSizing': 'border-box',
  'flex': '1',
  'minWidth': '0',
  'width': '100%',
  'margin': '0',
  'padding': '0',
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

export const autocompleteAffix = css({
  display: 'flex',
  alignItems: 'center',
  flexShrink: '0',
})

/** The clear and open buttons: icon buttons that bleed into the field */
export const autocompleteButton = css({
  'appearance': 'none',
  'boxSizing': 'border-box',
  'display': 'block',
  'flexShrink': '0',
  'margin': '0',
  'border': '0',
  'font': 'inherit',
  'outline': 'none',
  'cursor': 'default',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  '&:focus-visible': {
    boxShadow:
      'inset 0 0 0 {sizes.focus-ring.width} var(--card-focus-ring-color), inset 0 0 0 calc({sizes.focus-ring.width} * 2) var(--card-bg-color)',
  },
  '&[data-disabled]': {
    cursor: 'not-allowed',
  },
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
