import {css} from '#styled-system/css'

/** Wraps the `<select>` and the chevron laid over its right end */
export const selectRoot = css({
  display: 'inline-block',
  position: 'relative',
  width: '100%',
})

/**
 * The native `<select>`. Colors and border follow the state of the select itself; a read-only
 * select is a disabled one marked with `data-read-only`.
 */
export const select = css({
  'appearance': 'none',
  'backgroundColor': '{colors.input.default.enabled.bg}',
  'border': 0,
  'boxShadow': 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',
  'boxSizing': 'border-box',
  'color': '{colors.input.default.enabled.fg}',
  'fontFamily': '{fonts.sans}',
  'margin': 0,
  'outline': 'none',
  'paddingBottom': 'calc(var(--input-padding) - var(--input-descender))',
  'paddingLeft': 'var(--input-padding)',
  'paddingRight': 'calc(var(--input-padding) + var(--input-em) + var(--input-gap))',
  'paddingTop': 'calc(var(--input-padding) - var(--input-ascender))',
  'width': '100%',
  '&:disabled': {opacity: 1},
  '@media (hover: hover)': {
    '&:not(:disabled):hover': {
      backgroundColor: '{colors.input.default.hovered.bg}',
      color: '{colors.input.default.hovered.fg}',
    },
    // The focus ring is the box shadow of a focused select, hovered or not
    '&:not(:disabled):not(:focus):hover': {
      boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.hovered.border}',
    },
  },
  '&:not(:disabled):focus': {
    boxShadow:
      'inset 0 0 0 {sizes.focus-ring.width} {colors.focus-ring}, inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',
  },
  '&[data-read-only]': {
    backgroundColor: '{colors.input.default.read-only.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.read-only.border}',
    color: '{colors.input.default.read-only.fg}',
  },
  '&:not([data-read-only]):disabled': {
    backgroundColor: '{colors.input.default.disabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.disabled.border}',
    color: '{colors.input.default.disabled.fg}',
  },
})

/** The chevron: takes the color of the select's state */
export const selectIconBox = css({
  '--card-fg-color': '{colors.input.default.enabled.fg}',
  'boxSizing': 'border-box',
  'padding': 'var(--input-padding)',
  'pointerEvents': 'none',
  'position': 'absolute',
  'right': 0,
  'top': 0,
  '@media (hover: hover)': {
    'select:not(:disabled):not([data-read-only]):hover + &': {
      '--card-fg-color': '{colors.input.default.hovered.fg}',
    },
  },
  'select:disabled + &': {'--card-fg-color': '{colors.input.default.disabled.fg}'},
  'select[data-read-only] + &': {'--card-fg-color': '{colors.input.default.read-only.fg}'},
})
