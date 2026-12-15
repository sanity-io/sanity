import {css} from '#styled-system/css'

export const checkboxRoot = css({display: 'inline-block', position: 'relative'})

/**
 * The invisible native input, laid over the box. The box is the `span` after it, colored from the
 * input's state: unchecked, checked (the input's text color as the fill, as v4's), invalid,
 * read-only and disabled. The mark of an unchecked box takes the color of the text around it.
 * The state rules exclude each other (`:not([data-read-only]):not(:disabled)` on the enabled ones),
 * so no rule has to outweigh another by specificity.
 */
export const checkboxInput = css({
  'height': '100%',
  'left': 0,
  'margin': 0,
  'opacity': 0,
  'outline': 'none',
  'padding': 0,
  'position': 'absolute',
  'top': 0,
  'width': '100%',
  'zIndex': 1,

  '& + span': {
    backgroundColor: '{colors.input.default.enabled.bg}',
    borderRadius: '{radii.2}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',
    boxSizing: 'border-box',
    display: 'block',
    height: '{sizes.size.checkbox}',
    lineHeight: 1,
    position: 'relative',
    width: '{sizes.size.checkbox}',
  },
  '& + span > svg': {
    display: 'block',
    height: '100%',
    opacity: 0,
    position: 'absolute',
    width: '100%',
  },
  '& + span > svg > path': {
    strokeWidth: '1.5px',
    vectorEffect: 'non-scaling-stroke',
  },
  '&:checked:not(:indeterminate) + span > svg:first-child': {opacity: 1},
  '&:indeterminate + span > svg:last-child': {opacity: 1},

  '&:checked:not([data-read-only]):not(:disabled) + span': {
    backgroundColor: '{colors.input.default.enabled.fg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.fg}',
    color: '{colors.input.default.enabled.bg}',
  },
  '&[data-error]:not([data-read-only]):not(:disabled) + span': {
    backgroundColor: '{colors.input.invalid.enabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.invalid.enabled.border}',
    color: '{colors.input.invalid.enabled.fg}',
  },
  '&[data-error]:checked:not([data-read-only]):not(:disabled) + span': {
    backgroundColor: '{colors.solid.critical.enabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.solid.critical.enabled.border}',
    color: '{colors.solid.critical.enabled.fg}',
  },

  '&:not(:disabled):not([data-read-only]):focus-visible + span': {
    boxShadow: 'inset 0 0 0 {sizes.focus-ring.width} {colors.focus-ring}',
  },
  '&:not(:disabled):not([data-read-only]):focus-visible:checked + span': {
    boxShadow:
      '0 0 0 1px var(--card-bg-color), 0 0 0 calc(1px + {sizes.focus-ring.width}) {colors.focus-ring}',
  },

  '&[data-read-only] + span': {
    backgroundColor: '{colors.input.default.read-only.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.read-only.border}',
    color: '{colors.input.default.read-only.fg}',
  },
  '&[data-read-only]:checked + span': {
    backgroundColor: '{colors.input.default.read-only.muted-bg}',
  },
  '&:disabled:not([data-read-only]) + span': {
    backgroundColor: '{colors.input.default.disabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.disabled.border}',
    color: '{colors.input.default.disabled.fg}',
  },
  '&:disabled:not([data-read-only]):checked + span': {
    backgroundColor: '{colors.input.default.disabled.muted-bg}',
  },
})
