import {css} from '#styled-system/css'

export const radioRoot = css({display: 'inline-block', position: 'relative'})

/**
 * The invisible native input, laid over the circle. The circle is the `span` after it and its
 * `::after` is the mark, colored from the input's state. The state rules exclude each other
 * (`:not([data-read-only]):not(:disabled)` on the enabled ones), so no rule has to outweigh another
 * by specificity.
 */
export const radioInput = css({
  'appearance': 'none',
  'border': 0,
  'borderRadius': '9999px',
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
    borderRadius: '9999px',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',
    display: 'block',
    height: '{sizes.size.radio}',
    position: 'relative',
    width: '{sizes.size.radio}',
  },
  '& + span::after': {
    backgroundColor: '{colors.solid.primary.enabled.fg}',
    borderRadius: '9999px',
    content: '""',
    height: '{sizes.size.radio-mark}',
    left: 'calc(({sizes.size.radio} - {sizes.size.radio-mark}) / 2)',
    opacity: 0,
    position: 'absolute',
    top: 'calc(({sizes.size.radio} - {sizes.size.radio-mark}) / 2)',
    width: '{sizes.size.radio-mark}',
  },
  '&:checked:not([data-read-only]):not(:disabled) + span': {
    backgroundColor: '{colors.solid.primary.enabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.solid.primary.enabled.border}',
  },
  '&:checked + span::after': {opacity: 1},

  '&[data-error]:not([data-read-only]):not(:disabled) + span': {
    backgroundColor: '{colors.input.invalid.enabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.invalid.enabled.border}',
  },
  '&[data-error]:checked:not([data-read-only]):not(:disabled) + span': {
    backgroundColor: '{colors.solid.critical.enabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.solid.critical.enabled.border}',
  },
  '&[data-error]:checked:not([data-read-only]):not(:disabled) + span::after': {
    backgroundColor: '{colors.solid.critical.enabled.fg}',
  },

  '&:not(:disabled):not([data-read-only]):focus-visible + span': {
    boxShadow:
      'inset 0 0 0 {sizes.focus-ring.width} {colors.focus-ring}, inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',
  },
  '&:not(:disabled):not([data-read-only]):focus-visible:checked + span': {
    boxShadow:
      '0 0 0 1px var(--card-bg-color), 0 0 0 calc(1px + {sizes.focus-ring.width}) {colors.focus-ring}',
  },

  '&[data-read-only] + span': {
    backgroundColor: '{colors.input.default.read-only.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.read-only.border}',
  },
  '&[data-read-only] + span::after': {backgroundColor: '{colors.input.default.read-only.fg}'},
  '&:disabled:not([data-read-only]) + span': {
    backgroundColor: '{colors.input.default.disabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.disabled.border}',
  },
  '&:disabled:not([data-read-only]) + span::after': {
    backgroundColor: '{colors.input.default.disabled.fg}',
  },
})
