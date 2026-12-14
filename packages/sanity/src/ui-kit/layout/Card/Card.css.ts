import {css} from '#styled-system/css'

/** The text colour, as every Card has one; the minimum sizes are `Box`'s */
export const card = css({
  'color': 'var(--card-fg-color)',
  '&[data-as="pre"]': {font: 'inherit'},
})

/** The background of a Card, or of a `muted` Card */
export const surface = css({backgroundColor: 'var(--card-bg-color)'})
export const mutedSurface = css({backgroundColor: 'var(--card-muted-bg-color)'})

/**
 * A checkerboard of the background and the muted background, one space 3 square at a time. The
 * image reads the colours of the element's own state, because a custom property is computed where
 * it is set.
 */
export const checkered = css({
  '--card-bg-image':
    'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
  'backgroundSize': '{spacing.3} {spacing.3}',
  'backgroundPosition': '50% 50%',
  'backgroundImage': 'var(--card-bg-image)',
})

/**
 * What a Card rendered as a `button` or an `a` adds: the native look reset, and the cursor and focus
 * ring box-shadow. These selectors are one attribute more specific than a class, as in v4, so a
 * `shadow` prop does not replace the focus ring. The `border: 0` reset has no specificity
 * (`:where()`), so the one-class rules of the `border` props, and a call site's override, win.
 */
// Panda's selector type wants `&` at an end of the key
const buttonBorderReset: object = {':where(&[data-as="button"])': {border: '0'}}

export const button = css({
  '&[data-as="button"]': {
    '--card-focus-ring-box-shadow': 'none',
    'appearance': 'none',
    'outline': 'none',
    'font': 'inherit',
    'textAlign': 'inherit',
    'cursor': 'default',
    'boxShadow': 'var(--card-focus-ring-box-shadow)',
    'width': '[-webkit-fill-available]',
    '@supports (width: stretch)': {width: '[stretch]'},
    '@supports (width: -moz-available)': {width: '[-moz-available]'},
  },
  ...buttonBorderReset,
  '&[data-as="a"]': {
    outline: 'none',
    textDecoration: 'none',
    cursor: 'pointer',
    boxShadow: 'var(--card-focus-ring-box-shadow)',
  },
})

/**
 * `__unstable_focusRing`: an inset ring and the border inset, plus an outer ring when the theme's
 * focus ring offset and width call for one. The values come from the theme's focus ring tokens,
 * the way v4 derived them from `card.focusRing`.
 */
export const focusRing = css({
  '&:is([data-as="button"]:not(:disabled), [data-as="a"]:not([data-disabled])):focus-visible': {
    '--card-focus-ring-box-shadow':
      'inset 0 0 0 max(0px, calc({spacing.focus-ring.offset} * -1)) var(--card-focus-ring-color), inset 0 0 0 {sizes.size.border-width} var(--card-border-color), 0 0 0 max(0px, {spacing.focus-ring.offset}) var(--card-bg-color), 0 0 0 max(0px, calc({spacing.focus-ring.offset} + {sizes.focus-ring.width})) var(--card-focus-ring-color)',
  },
})
