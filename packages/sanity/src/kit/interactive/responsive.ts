import {layoutStyles, type Radius} from '../primitives/layout'
import {channels} from '../primitives/layout.styles'
import {
  addChannel,
  BREAKPOINT_COUNT,
  isResponsiveArray,
  type Responsive,
  type StyleXArg,
} from '../primitives/responsive'
import {primitiveTokens} from '../primitives/tokens'
import {sizeStyles} from '../primitives/typography'
import {
  fieldClear,
  fieldFont,
  fieldIconSlot,
  fieldIconVars,
  fieldSpace,
} from './fieldPadding.styles'

export type {Radius, Responsive}

/**
 * The `padding` style(s) of a v4 `padding` prop. A step the theme has a token for is a static
 * style, and only a responsive array sets inline custom properties.
 */
export function paddingStyles(value: Responsive<number> | undefined): StyleXArg[] {
  return layoutStyles({padding: value})
}

/** The value of each breakpoint of a responsive prop: a breakpoint without a value takes the one before. */
function perBreakpoint(value: Responsive<number>): number[] {
  const values = isResponsiveArray(value) ? value : [value]
  const filled: number[] = []
  let previous = 0
  for (let i = 0; i < BREAKPOINT_COUNT; i++) {
    const current = values[i]
    if (current !== null && current !== undefined) previous = current
    filled.push(previous)
  }
  return filled
}

const asIs = (value: string): string => value

const textStepToken = (fontSize: number, part: string): string | undefined =>
  primitiveTokens[`--sanity-font-text-${Math.min(4, Math.max(0, Math.round(fontSize)))}-${part}`]

/**
 * The padding of each side of a field at each breakpoint, for a responsive `padding` or `fontSize`:
 * the same `calc()` the static styles have, written to the inline custom properties of the
 * `padding*` channels.
 */
function responsiveFieldPadding(
  padding: Responsive<number>,
  fontSize: Responsive<number>,
): StyleXArg[] | undefined {
  const border = primitiveTokens['--sanity-size-border-width']
  const steps = perBreakpoint(padding)
  const fonts = perBreakpoint(fontSize)
  const top: string[] = []
  const bottom: string[] = []
  const inline: string[] = []
  for (let i = 0; i < BREAKPOINT_COUNT; i++) {
    const space = primitiveTokens[`--sanity-space-${steps[i]}`]
    const ascender = textStepToken(fonts[i] as number, 'ascender')
    const descender = textStepToken(fonts[i] as number, 'descender')
    if (!border || !space || !ascender || !descender) return undefined
    top.push(`calc(${space} - ${ascender} - ${border})`)
    bottom.push(`calc(${space} - ${descender} - ${border})`)
    inline.push(`calc(${space} - ${border})`)
  }
  const styles: StyleXArg[] = []
  addChannel(styles, channels.paddingTop, top, asIs)
  addChannel(styles, channels.paddingBottom, bottom, asIs)
  addChannel(styles, channels.paddingLeft, inline, asIs)
  addChannel(styles, channels.paddingRight, inline, asIs)
  return styles
}

/**
 * The padding of a text field, as v4 has it: the text's ascender and descender come off the top
 * and bottom padding, and the field's own border comes off all four, because v4 draws its border
 * inset, so a field is as high as v4's (`padding={3}` and `fontSize={2}` make 35px, not 49px). A
 * step the theme has no tokens for takes the plain `padding`. A responsive `padding` or `fontSize`
 * takes the same trim at every breakpoint, from inline custom properties.
 */
export function fieldPaddingStyles(
  padding: Responsive<number> | undefined,
  fontSize: Responsive<number> | undefined,
): StyleXArg[] {
  if (padding === undefined || fontSize === undefined) return paddingStyles(padding)
  if (isResponsiveArray(padding) || isResponsiveArray(fontSize)) {
    return responsiveFieldPadding(padding, fontSize) ?? paddingStyles(padding)
  }
  const font = fieldFont[`s${fontSize}` as keyof typeof fieldFont] as StyleXArg | undefined
  const space = fieldSpace[`s${padding}` as keyof typeof fieldSpace] as StyleXArg | undefined
  if (!font || !space) return paddingStyles(padding)
  return [font, space]
}

const FIELD_ICON_VARS = {
  size: {
    styles: Object.fromEntries(
      [0, 1, 2, 3, 4].map((size) => [
        String(size),
        fieldIconVars[`s${size}` as keyof typeof fieldIconVars],
      ]),
    ),
    dyn: channels.fieldIconSize.dyn,
  },
  trim: {styles: {}, dyn: channels.fieldIconTrim.dyn},
}

const fieldIconSize = (size: number): string =>
  primitiveTokens[`--sanity-font-text-${Math.min(4, Math.max(0, Math.round(size)))}-icon-size`] ??
  '0px'
const fieldIconTrim = (size: number): string =>
  `calc(${primitiveTokens[`--sanity-font-text-${Math.min(4, Math.max(0, Math.round(size)))}-ascender`] ?? '0px'} * -1 - 1px)`

/**
 * The styles of a field's icon slot, as v4 sizes an icon in a field: at the icon size of the
 * field's font size, with the icon trimmed on every side like `Text` trims it. A step of the text
 * sizes is a static style, and only a responsive array writes inline custom properties.
 */
export function fieldIconStyles(fontSize: Responsive<number> | undefined): StyleXArg[] {
  const styles: StyleXArg[] = [fieldIconSlot.slot]
  if (fontSize === undefined) return styles
  if (typeof fontSize === 'number') {
    styles.push(FIELD_ICON_VARS.size.styles[String(Math.min(4, Math.max(0, Math.round(fontSize))))])
    return styles
  }
  addChannel(styles, FIELD_ICON_VARS.size, fontSize, fieldIconSize)
  addChannel(styles, FIELD_ICON_VARS.trim, fontSize, fieldIconTrim)
  return styles
}

const clearInset = (step: number): number => (step === 0 ? 0 : step <= 2 ? 1 : step - 2)
const clearPadding = (step: number): number => (step <= 1 ? 0 : step === 2 ? 1 : step - 1)

/**
 * The styles of a text field's clear button as v4 sizes it: an icon at the icon size of the field's
 * font size, in a button padded by a step that follows the field's `padding`, that far from the
 * field's edge. A step of the space scale is a static style, and only a responsive `padding` writes
 * inline custom properties.
 */
export function fieldClearStyles(
  padding: Responsive<number> | undefined,
  fontSize: Responsive<number> | undefined,
  radius: Responsive<Radius> | undefined,
): StyleXArg[] {
  const styles = fieldIconStyles(fontSize)
  if (padding !== undefined && !isResponsiveArray(padding)) {
    const step = fieldClear[`s${padding}` as keyof typeof fieldClear] as StyleXArg | undefined
    if (step) styles.push(step)
  } else if (isResponsiveArray(padding)) {
    const steps = perBreakpoint(padding)
    const space = (step: number) => primitiveTokens[`--sanity-space-${step}`] ?? '0px'
    addChannel(
      styles,
      channels.marginRight,
      steps.map((step) => `calc(${space(clearInset(step))} - ${space(step)})`),
      asIs,
    )
    addChannel(
      styles,
      channels.padding,
      steps.map((step) => space(clearPadding(step))),
      asIs,
    )
  }
  styles.push(...radiusStyles(radius))
  return styles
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
