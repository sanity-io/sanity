import {rem, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {type CSSProperties} from 'react'

import {focusRingBorderStyle, focusRingStyle} from './helpers'
import {borderBoxShadowVar, focusBoxShadowVar, focusRing, radiusVar} from './useFocusRing.css'

export interface FocusRingOptions {
  border?: boolean
  radius?: number
}

/**
 * Class and inline variables that draw the focus ring on a card. Merge `className` and `style`
 * into the card's own props; the card's `style` should come last so it can override them.
 */
export function useFocusRing({border, radius}: FocusRingOptions): {
  className: string
  style: CSSProperties
} {
  const {card, color, radius: radiusScale} = useThemeV2()

  const borderStyle = {width: border ? 1 : 0, color: 'var(--card-border-color)'}

  return {
    className: focusRing,
    style: {
      [radiusVar]: `${rem(radiusScale[radius ?? 1])}`,
      [borderBoxShadowVar]: focusRingBorderStyle(borderStyle),
      [focusBoxShadowVar]: focusRingStyle({
        border: borderStyle,
        base: color,
        focusRing: {
          ...card.focusRing,
          // An offset of 0 is needed to avoid the focus ring overlap the border of the inner items, the theme has an offset of -1
          // Detected in empty array items.
          offset: 0,
        },
      }),
    } as CSSProperties,
  }
}
