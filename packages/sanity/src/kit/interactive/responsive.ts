import * as stylex from '@stylexjs/stylex'

import {layoutStyles, type Radius} from '../primitives/layout'
import {channels} from '../primitives/layout.styles'
import {
  addChannel,
  isResponsiveArray,
  type Responsive,
  type StyleXArg,
} from '../primitives/responsive'
import {primitiveTokens} from '../primitives/tokens'
import {sizeStyles} from '../primitives/typography'

export type {Radius, Responsive}

/**
 * The `padding` style(s) of a v4 `padding` prop. A step the theme has a token for is a static
 * style, and only a responsive array sets inline custom properties.
 */
export function paddingStyles(value: Responsive<number> | undefined): StyleXArg[] {
  return layoutStyles({padding: value})
}

const fieldPadding = stylex.create({
  trimmed: (top: string, right: string, bottom: string, left: string) => ({
    paddingBottom: bottom,
    paddingLeft: left,
    paddingRight: right,
    paddingTop: top,
  }),
})

/**
 * The padding of a text field, as v4 has it: the text's ascender and descender come off the top
 * and bottom padding, and the field's own border comes off all four, because v4 draws its border
 * inset, so a field is as high as v4's (`padding={3}` and `fontSize={2}` make 35px, not 49px). A
 * responsive `padding` or `fontSize`, and a step the theme has no tokens for, take the plain
 * `padding`.
 */
export function fieldPaddingStyles(
  padding: Responsive<number> | undefined,
  fontSize: Responsive<number> | undefined,
): StyleXArg[] {
  if (padding === undefined || isResponsiveArray(padding)) return paddingStyles(padding)
  const size = fontSize === undefined || isResponsiveArray(fontSize) ? undefined : fontSize
  const space = primitiveTokens[`--sanity-space-${padding}`]
  const ascender = primitiveTokens[`--sanity-font-text-${size}-ascender`]
  const descender = primitiveTokens[`--sanity-font-text-${size}-descender`]
  const border = primitiveTokens['--sanity-size-border-width']
  if (!space || !ascender || !descender || !border) return paddingStyles(padding)
  const inline = `calc(${space} - ${border})`
  return [
    fieldPadding.trimmed(
      `calc(${space} - ${ascender} - ${border})`,
      inline,
      `calc(${space} - ${descender} - ${border})`,
      inline,
    ),
  ]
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

/** A v4 popup `width`: an index into the container widths (0 to 5), or `'auto'`. */
export type PopupWidth = number | 'auto'

const VIEWPORT_CAP = 'calc(100vw - 16px)'

function popupCap(width: PopupWidth): string {
  const container = primitiveTokens[`--sanity-container-${width}`]
  return width === 'auto' || !container ? VIEWPORT_CAP : `min(${container}, ${VIEWPORT_CAP})`
}

function containerWidth(width: PopupWidth): string {
  return (width === 'auto' ? undefined : primitiveTokens[`--sanity-container-${width}`]) ?? 'auto'
}

/**
 * The `max-width` of a v4 popup `width` (`Popover`, `MenuButton`'s `popover`): the container width
 * of that step at each breakpoint, as v4 caps its popovers, and never past the viewport. It is
 * the cap, not a width in pixels: the popup is as wide as its content up to it.
 */
export function popupWidthStyles(value: Responsive<PopupWidth> | undefined): StyleXArg[] {
  const styles: StyleXArg[] = []
  addChannel(styles, channels.popupMaxWidth, value, popupCap, VIEWPORT_CAP)
  return styles
}

/** The `width` of a v4 dialog `width` step: the container width at each breakpoint. */
export function containerWidthStyles(value: Responsive<PopupWidth> | undefined): StyleXArg[] {
  const styles: StyleXArg[] = []
  addChannel(styles, channels.containerWidth, value, containerWidth, 'auto')
  return styles
}
