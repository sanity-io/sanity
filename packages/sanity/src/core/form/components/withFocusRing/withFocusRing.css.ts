import {css} from '#styled-system/css'

/** Set inline by `withFocusRing` from the `$radius` prop (a step of the radius scale). */
export const radiusVar = '--focus-ring-radius'
/** Set inline by `withFocusRing` from the `$border` prop. */
export const borderWidthVar = '--focus-ring-border-width'

export const focusRing = css({
  '--card-focus-box-shadow': `inset 0 0 0 var(${borderWidthVar}) var(--card-border-color)`,

  'borderRadius': `var(${radiusVar})`,
  'outline': 'none',
  'boxShadow': 'var(--card-focus-box-shadow)',

  // An offset of 0 is needed to avoid the focus ring overlap the border of the inner items.
  // Detected in empty array items.
  '&&:focus': {
    '--card-focus-box-shadow': `inset 0 0 0 var(${borderWidthVar}) var(--card-border-color), 0 0 0 2px var(--card-focus-ring-color)`,
  },
})
