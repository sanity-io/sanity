import {css} from '#styled-system/css'

// The base declarations double the class: a kit `Card`'s own `border` and `radius` classes set
// `box-shadow` and `border-radius` on the same element.
export const withFocusRingRoot = css({
  '&&': {
    outline: 'none',
    boxShadow: 'var(--card-focus-box-shadow)',
  },
})

export const withFocusRingBorder = css({
  '&&': {
    '--card-focus-box-shadow': 'inset 0 0 0 1px var(--card-border-color)',
    '&:focus': {
      // An offset of 0 is needed to avoid the focus ring overlap the border of the inner items, the
      // theme has an offset of -1. Detected in empty array items.
      '--card-focus-box-shadow':
        'inset 0 0 0 1px var(--card-border-color), 0 0 0 {sizes.focus-ring.width} var(--card-focus-ring-color)',
    },
  },
})

export const withFocusRingBorderless = css({
  '&&': {
    '--card-focus-box-shadow': 'inset 0 0 0 0px var(--card-border-color)',
    '&:focus': {
      '--card-focus-box-shadow':
        'inset 0 0 0 0px var(--card-border-color), 0 0 0 {sizes.focus-ring.width} var(--card-focus-ring-color)',
    },
  },
})

export const withFocusRingRadius = [
  css({'&&': {borderRadius: '{radii.0}'}}),
  css({'&&': {borderRadius: '{radii.1}'}}),
  css({'&&': {borderRadius: '{radii.2}'}}),
  css({'&&': {borderRadius: '{radii.3}'}}),
  css({'&&': {borderRadius: '{radii.4}'}}),
  css({'&&': {borderRadius: '{radii.5}'}}),
  css({'&&': {borderRadius: '{radii.6}'}}),
] as const
