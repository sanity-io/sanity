import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/** The text field look shared by `TextInput` and `Autocomplete`, from the theme's input tokens. */
export const fieldStyles = stylex.create({
  root: {
    alignItems: 'stretch',
    boxSizing: 'border-box',
    color: semantic['--sanity-color-input-default-enabled-fg'],
    display: 'flex',
    fontFamily: primitives['--sanity-font-family-sans'],
    minWidth: 0,
    position: 'relative',
  },
  field: {
    alignItems: 'center',
    backgroundColor: {
      'default': semantic['--sanity-color-input-default-enabled-bg'],
      ':hover': semantic['--sanity-color-input-default-hovered-bg'],
    },
    borderStyle: 'solid',
    borderWidth: primitives['--sanity-size-border-width'],
    borderColor: {
      'default': semantic['--sanity-color-input-default-enabled-border'],
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
    },
    boxSizing: 'border-box',
    display: 'flex',
    flex: 1,
    minWidth: 0,
    outlineColor: semantic['--sanity-color-focus-ring'],
    outlineOffset: 1,
    outlineStyle: {'default': 'none', ':has(input:focus-visible)': 'solid'},
    outlineWidth: 2,
    position: 'relative',
  },
  fieldBorderless: {
    borderColor: 'transparent',
  },
  fieldNoFocusRing: {
    outlineStyle: 'none',
  },
  fieldReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    borderColor: semantic['--sanity-color-input-default-read-only-border'],
    color: semantic['--sanity-color-input-default-read-only-fg'],
  },
  fieldDisabled: {
    backgroundColor: semantic['--sanity-color-input-default-disabled-bg'],
    borderColor: semantic['--sanity-color-input-default-disabled-border'],
    color: semantic['--sanity-color-input-default-disabled-fg'],
  },
  fieldInvalid: {
    backgroundColor: semantic['--sanity-color-input-invalid-enabled-bg'],
    borderColor: semantic['--sanity-color-input-invalid-enabled-border'],
    color: semantic['--sanity-color-input-invalid-enabled-fg'],
  },
  input: {
    'appearance': 'none',
    'backgroundColor': 'transparent',
    'borderWidth': 0,
    'boxSizing': 'border-box',
    'color': 'inherit',
    'flex': 1,
    'font': 'inherit',
    'fontWeight': primitives['--sanity-font-text-weight-regular'],
    'margin': 0,
    'minWidth': 0,
    'outlineStyle': 'none',
    'padding': 0,
    '::placeholder': {
      color: semantic['--sanity-color-input-default-enabled-placeholder'],
    },
  },
  inputMedium: {
    fontWeight: primitives['--sanity-font-text-weight-medium'],
  },
  inputSemibold: {
    fontWeight: primitives['--sanity-font-text-weight-semibold'],
  },
  inputBold: {
    fontWeight: primitives['--sanity-font-text-weight-bold'],
  },
  slot: {
    alignItems: 'center',
    color: semantic['--sanity-color-surface-default-icon'],
    display: 'flex',
    flexShrink: 0,
  },
  clear: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: {
      'default': 'transparent',
      ':hover': semantic['--sanity-color-ghost-default-hovered-bg'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    borderWidth: 0,
    color: semantic['--sanity-color-surface-default-icon'],
    cursor: 'default',
    alignSelf: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    flexShrink: 0,
    font: 'inherit',
    // A margin the button's height cannot outgrow keeps it out of the field's height, and
    // `align-self` still centres it
    marginBlock: -1000,
  },
  affix: {
    alignItems: 'center',
    borderColor: semantic['--sanity-color-input-default-enabled-border'],
    borderStyle: 'solid',
    borderWidth: 0,
    boxSizing: 'border-box',
    display: 'flex',
    flexShrink: 0,
  },
  // As in v4, the content of an affix overlaps its border by a pixel on every side, so an affix is
  // as high as its content and the joined control is as high as without the border
  affixContent: {
    display: 'block',
    margin: -1,
  },
  // A prefix and a suffix are joined to the field as in v4: they take the field's border on the
  // outer three sides and the field's border is the divider, so the corners they share are square.
  prefix: {
    borderBottomWidth: primitives['--sanity-size-border-width'],
    borderLeftWidth: primitives['--sanity-size-border-width'],
    borderTopWidth: primitives['--sanity-size-border-width'],
    borderBottomRightRadius: 0,
    borderTopRightRadius: 0,
  },
  suffix: {
    borderBottomWidth: primitives['--sanity-size-border-width'],
    borderRightWidth: primitives['--sanity-size-border-width'],
    borderTopWidth: primitives['--sanity-size-border-width'],
    borderBottomLeftRadius: 0,
    borderTopLeftRadius: 0,
  },
  fieldAfterPrefix: {
    borderBottomLeftRadius: 0,
    borderTopLeftRadius: 0,
  },
  fieldBeforeSuffix: {
    borderBottomRightRadius: 0,
    borderTopRightRadius: 0,
  },
})
