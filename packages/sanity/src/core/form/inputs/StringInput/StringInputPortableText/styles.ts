import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const BORDER_WIDTH = primitives['--sanity-size-border-width']
const TRIM_TOP = `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-font-text-2-ascender']})`
const TRIM_BOTTOM = `calc(${primitives['--sanity-space-3']} - ${primitives['--sanity-font-text-2-descender']})`

/**
 * The text input look of the kit's `TextInput` for a Portable Text Editor. The root is the marker
 * the representation (the background and border behind the editable) reads the hover and focus
 * state from.
 */
export const styles = stylex.create({
  root: {
    display: 'block',
    flex: 1,
    minWidth: 0,
    position: 'relative',
  },
  input: {
    'alignItems': 'center',
    'appearance': 'none',
    'backgroundColor': 'transparent',
    'borderRadius': 0,
    'borderWidth': 0,
    'boxSizing': 'border-box',
    'color': semantic['--sanity-color-input-default-enabled-fg'],
    'display': 'flex',
    'fontFamily': primitives['--sanity-font-family-sans'],
    'fontSize': primitives['--sanity-font-text-2-font-size'],
    'fontWeight': primitives['--sanity-font-text-weight-regular'],
    'lineHeight': primitives['--sanity-font-text-2-line-height'],
    'margin': 0,
    'outlineStyle': 'none',
    'paddingBottom': TRIM_BOTTOM,
    'paddingLeft': primitives['--sanity-space-3'],
    'paddingRight': primitives['--sanity-space-3'],
    'paddingTop': TRIM_TOP,
    'position': 'relative',
    'width': '100%',
    'zIndex': 1,
    '::placeholder': {
      color: semantic['--sanity-color-input-default-enabled-placeholder'],
    },
  },
  multiline: {
    alignItems: 'flex-start',
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
  },
  placeholder: {
    display: 'block',
    paddingBottom: TRIM_BOTTOM,
    paddingLeft: primitives['--sanity-space-3'],
    paddingRight: primitives['--sanity-space-3'],
    paddingTop: TRIM_TOP,
  },
  representation: {
    backgroundColor: {
      default: semantic['--sanity-color-input-default-enabled-bg'],
      [stylex.when.ancestor(':hover')]: semantic['--sanity-color-input-default-hovered-bg'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    bottom: 0,
    boxShadow: {
      default: `inset 0 0 0 ${BORDER_WIDTH} ${semantic['--sanity-color-input-default-enabled-border']}`,
      [stylex.when.ancestor(':hover')]:
        `inset 0 0 0 ${BORDER_WIDTH} ${semantic['--sanity-color-input-default-hovered-border']}`,
      [stylex.when.ancestor(':focus-within')]:
        `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${semantic['--sanity-color-focus-ring']}, inset 0 0 0 ${BORDER_WIDTH} ${semantic['--sanity-color-input-default-enabled-border']}`,
    },
    display: 'block',
    left: 0,
    pointerEvents: 'none',
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 0,
  },
  representationInvalid: {
    backgroundColor: {
      default: semantic['--sanity-color-input-invalid-enabled-bg'],
      [stylex.when.ancestor(':hover')]: semantic['--sanity-color-input-invalid-hovered-bg'],
    },
    boxShadow: {
      default: `inset 0 0 0 ${BORDER_WIDTH} ${semantic['--sanity-color-input-invalid-enabled-border']}`,
      [stylex.when.ancestor(':hover')]:
        `inset 0 0 0 ${BORDER_WIDTH} ${semantic['--sanity-color-input-invalid-hovered-border']}`,
      [stylex.when.ancestor(':focus-within')]:
        `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${semantic['--sanity-color-focus-ring']}, inset 0 0 0 ${BORDER_WIDTH} ${semantic['--sanity-color-input-default-enabled-border']}`,
    },
  },
  inputReadOnly: {
    color: semantic['--sanity-color-input-default-read-only-fg'],
  },
  representationReadOnly: {
    backgroundColor: semantic['--sanity-color-input-default-read-only-bg'],
    boxShadow: {
      default: `inset 0 0 0 ${BORDER_WIDTH} ${semantic['--sanity-color-input-default-read-only-border']}`,
      [stylex.when.ancestor(':focus-within')]:
        `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${semantic['--sanity-color-focus-ring']}, inset 0 0 0 ${BORDER_WIDTH} ${semantic['--sanity-color-input-default-read-only-border']}`,
    },
  },
})
