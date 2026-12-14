import {layoutStyles, type Radius} from '../primitives/layout'
import {type Responsive, type StyleXArg} from '../primitives/responsive'
import {sizeStyles} from '../primitives/typography'

export type {Radius, Responsive}

/**
 * The `padding` style(s) of a v4 `padding` prop. A step the theme has a token for is a static
 * style, and only a responsive array sets inline custom properties.
 */
export function paddingStyles(value: Responsive<number> | undefined): StyleXArg[] {
  return layoutStyles({padding: value})
}

/** The `gap` style(s) of a v4 `gap` prop. */
export function gapStyles(value: Responsive<number> | undefined): StyleXArg[] {
  return layoutStyles({gap: value})
}

/** The `border-radius` style(s) of a v4 `radius` prop. */
export function radiusStyles(value: Responsive<Radius> | undefined): StyleXArg[] {
  return layoutStyles({radius: value})
}

/** The font size and line height style(s) of a v4 `fontSize` prop. */
export function fontSizeStyles(value: Responsive<number> | undefined): StyleXArg[] {
  const styles: StyleXArg[] = []
  if (value !== undefined) sizeStyles(styles, 'text', value, false)
  return styles
}
