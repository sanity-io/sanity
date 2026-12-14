import * as stylex from '@stylexjs/stylex'

import {channels} from './layout.styles'
import {addChannel, type Channel, type Responsive, type StyleXArg} from './responsive'
import {primitiveTokens, semanticTokens} from './tokens'

/** The `var()` of a theme token, or `fallback` for an index the scale does not have. */
function token(group: Readonly<Record<string, string>>, name: string, fallback = '0px'): string {
  return group[name] ?? fallback
}

/** `var(--sanity-space-N)` for a space index. Negative indexes give the negated space. */
export function spaceVar(index: number): string {
  const value = token(primitiveTokens, `--sanity-space-${Math.abs(index)}`)
  return index < 0 ? `calc(${value} * -1)` : value
}

export function radiusVar(radius: number | 'full'): string {
  return radius === 'full' ? '9999px' : token(primitiveTokens, `--sanity-radius-${radius}`)
}

export function elevationVar(shadow: number): string {
  return shadow === 0
    ? '0 0 #0000'
    : token(semanticTokens, `--sanity-elevation-${shadow}`, '0 0 #0000')
}

export type Space = number
export type SpaceOrAuto = number | 'auto'

export type BoxDisplay =
  | 'none'
  | 'block'
  | 'grid'
  | 'flex'
  | 'inline-block'
  | 'inline-flex'
  | 'inline-grid'
export type BoxHeight = 'stretch' | 'fill' | (string & {})
export type BoxOverflow = 'visible' | 'hidden' | 'auto' | 'scroll' | 'clip'
export type BoxSizing = 'content' | 'border'
export type FlexAlign = 'flex-start' | 'flex-end' | 'center' | 'baseline' | 'stretch'
export type FlexDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse'
export type FlexJustify =
  | 'flex-start'
  | 'flex-end'
  | 'center'
  | 'space-between'
  | 'space-around'
  | 'space-evenly'
export type FlexWrap = 'wrap' | 'wrap-reverse' | 'nowrap'
export type Radius = number | 'full'
export type Position = 'absolute' | 'fixed' | 'relative' | 'static' | 'sticky'

/**
 * The layout props of the Studio kit: `@sanity/ui` v4's box, flex item, grid item, margin, padding,
 * border, radius and shadow props, plus the `ui5` ones that do not clash (`flexGrow`, `minWidth`,
 * `position`, `zIndex`, ...). Every one takes an array for several breakpoints.
 */
export interface LayoutProps {
  display?: Responsive<BoxDisplay>
  /** `'stretch'` and `'fill'` as in v4, or any CSS height as in `ui5` */
  height?: Responsive<BoxHeight>
  minHeight?: Responsive<string>
  maxHeight?: Responsive<string>
  width?: Responsive<string>
  minWidth?: Responsive<string>
  maxWidth?: Responsive<string>
  overflow?: Responsive<BoxOverflow>
  overflowX?: Responsive<BoxOverflow>
  overflowY?: Responsive<BoxOverflow>
  sizing?: Responsive<BoxSizing>
  position?: Responsive<Position>
  top?: Responsive<SpaceOrAuto>
  right?: Responsive<SpaceOrAuto>
  bottom?: Responsive<SpaceOrAuto>
  left?: Responsive<SpaceOrAuto>
  zIndex?: Responsive<number>

  /** v4's `flex` item shorthand */
  flex?: Responsive<number | 'none' | 'auto' | 'initial'>
  flexGrow?: Responsive<number>
  flexShrink?: Responsive<number>
  flexBasis?: Responsive<string>

  gridColumn?: Responsive<'auto' | 'full' | number | (string & {})>
  gridColumnStart?: Responsive<'auto' | number>
  gridColumnEnd?: Responsive<'auto' | number>
  gridRow?: Responsive<'auto' | 'full' | number | (string & {})>
  gridRowStart?: Responsive<'auto' | number>
  gridRowEnd?: Responsive<'auto' | number>

  padding?: Responsive<Space>
  paddingX?: Responsive<Space>
  paddingY?: Responsive<Space>
  paddingTop?: Responsive<Space>
  paddingRight?: Responsive<Space>
  paddingBottom?: Responsive<Space>
  paddingLeft?: Responsive<Space>

  margin?: Responsive<SpaceOrAuto>
  marginX?: Responsive<SpaceOrAuto>
  marginY?: Responsive<SpaceOrAuto>
  marginTop?: Responsive<SpaceOrAuto>
  marginRight?: Responsive<SpaceOrAuto>
  marginBottom?: Responsive<SpaceOrAuto>
  marginLeft?: Responsive<SpaceOrAuto>

  border?: Responsive<boolean>
  borderTop?: Responsive<boolean>
  borderRight?: Responsive<boolean>
  borderBottom?: Responsive<boolean>
  borderLeft?: Responsive<boolean>
  radius?: Responsive<Radius>
  shadow?: Responsive<number>
}

/** The props of a flex or grid container that take a gap. */
export interface GapProps {
  gap?: Responsive<Space | 'inherit'>
  rowGap?: Responsive<Space | 'inherit'>
  columnGap?: Responsive<Space | 'inherit'>
}

type CssValue = string | number | boolean

const asString = (value: CssValue): string => String(value)
const asSpace = (value: CssValue): string =>
  typeof value === 'number' ? spaceVar(value) : String(value)
const asHeight = (value: CssValue): string =>
  value === 'stretch' ? '100%' : value === 'fill' ? 'stretch' : String(value)
const asRadius = (value: CssValue): string => radiusVar(value === 'full' ? 'full' : Number(value))
const asElevation = (value: CssValue): string => elevationVar(Number(value))
const asBoxSizing = (value: CssValue): string =>
  value === 'content' ? 'content-box' : 'border-box'
const asGridItem = (value: CssValue): string =>
  value === 'full' ? '1 / -1' : typeof value === 'number' ? `span ${value}` : String(value)
const asGridLine = (value: CssValue): string => String(value)
const asColumns = (value: CssValue): string =>
  typeof value === 'number' ? `repeat(${value}, minmax(0, 1fr))` : String(value)
const asTrack = (value: CssValue): string =>
  ({min: 'min-content', max: 'max-content', fr: 'minmax(0, 1fr)'})[String(value)] ?? String(value)
const borderShadow =
  (shadow: string) =>
  (value: CssValue): string =>
    value ? `${shadow} var(--card-border-color)` : '0 0 #0000'

type Entry = readonly [
  prop: keyof (LayoutProps & GapProps),
  channel: Channel,
  toCss: (v: never) => string,
]

const ENTRIES: readonly Entry[] = [
  ['display', channels.display, asString],
  ['position', channels.position, asString],
  ['top', channels.top, asSpace],
  ['right', channels.right, asSpace],
  ['bottom', channels.bottom, asSpace],
  ['left', channels.left, asSpace],
  ['zIndex', channels.zIndex, asString],
  ['sizing', channels.boxSizing, asBoxSizing],
  ['width', channels.width, asString],
  ['minWidth', channels.minWidth, asString],
  ['maxWidth', channels.maxWidth, asString],
  ['height', channels.height, asHeight],
  ['minHeight', channels.minHeight, asString],
  ['maxHeight', channels.maxHeight, asString],
  ['overflow', channels.overflow, asString],
  ['overflowX', channels.overflowX, asString],
  ['overflowY', channels.overflowY, asString],
  ['flex', channels.flex, asString],
  ['flexGrow', channels.flexGrow, asString],
  ['flexShrink', channels.flexShrink, asString],
  ['flexBasis', channels.flexBasis, asString],
  ['gridColumn', channels.gridColumn, asGridItem],
  ['gridColumnStart', channels.gridColumnStart, asGridLine],
  ['gridColumnEnd', channels.gridColumnEnd, asGridLine],
  ['gridRow', channels.gridRow, asGridItem],
  ['gridRowStart', channels.gridRowStart, asGridLine],
  ['gridRowEnd', channels.gridRowEnd, asGridLine],
  ['gap', channels.gap, asSpace],
  ['rowGap', channels.rowGap, asSpace],
  ['columnGap', channels.columnGap, asSpace],
  ['padding', channels.padding, asSpace],
  ['paddingX', channels.paddingX, asSpace],
  ['paddingY', channels.paddingY, asSpace],
  ['paddingTop', channels.paddingTop, asSpace],
  ['paddingRight', channels.paddingRight, asSpace],
  ['paddingBottom', channels.paddingBottom, asSpace],
  ['paddingLeft', channels.paddingLeft, asSpace],
  ['margin', channels.margin, asSpace],
  ['marginX', channels.marginX, asSpace],
  ['marginY', channels.marginY, asSpace],
  ['marginTop', channels.marginTop, asSpace],
  ['marginRight', channels.marginRight, asSpace],
  ['marginBottom', channels.marginBottom, asSpace],
  ['marginLeft', channels.marginLeft, asSpace],
  ['radius', channels.radius, asRadius],
  ['shadow', channels.shadow, asElevation],
]

const BORDER_ENTRIES: readonly Entry[] = [
  ['border', channels.border, borderShadow('inset 0 0 0 1px')],
  ['borderTop', channels.borderTop, borderShadow('inset 0 1px 0 0')],
  ['borderRight', channels.borderRight, borderShadow('inset -1px 0 0 0')],
  ['borderBottom', channels.borderBottom, borderShadow('inset 0 -1px 0 0')],
  ['borderLeft', channels.borderLeft, borderShadow('inset 1px 0 0 0')],
]

/** Every prop name `layoutStyles()` reads. */
const LAYOUT_PROPS: ReadonlySet<string> = new Set(
  [...ENTRIES, ...BORDER_ENTRIES].map(([prop]) => prop),
)
const GAP_PROPS: ReadonlySet<string> = new Set(['gap', 'rowGap', 'columnGap'])

export const layoutPropNames = LAYOUT_PROPS

export interface FlexParentProps {
  /** `align-items`. v4 calls it `align` on `Flex` */
  alignItems?: Responsive<FlexAlign>
  justifyContent?: Responsive<FlexJustify>
  flexDirection?: Responsive<FlexDirection>
  flexWrap?: Responsive<FlexWrap>
}

/** Adds the styles of the flex container props. */
export function flexParentStyles(props: FlexParentProps, into: StyleXArg[]): StyleXArg[] {
  addChannel(into, channels.flexDirection, props.flexDirection, asString)
  addChannel(into, channels.flexWrap, props.flexWrap, asString)
  addChannel(into, channels.alignItems, props.alignItems, asString)
  addChannel(into, channels.justifyContent, props.justifyContent, asString)
  return into
}

export const baseStyles = stylex.create({
  box: {
    boxSizing: 'border-box',
    display: {'default': 'block', ':where([hidden])': 'none'},
  },
  // Every layer starts empty, so a border or a shadow set on an ancestor card is not inherited
  shadowLayers: {
    '--kit-bs-border': '0 0 #0000',
    '--kit-bs-top': '0 0 #0000',
    '--kit-bs-right': '0 0 #0000',
    '--kit-bs-bottom': '0 0 #0000',
    '--kit-bs-left': '0 0 #0000',
    '--kit-elevation': '0 0 #0000',
    '--kit-focus': '0 0 #0000',
    'boxShadow':
      'var(--kit-bs-border), var(--kit-bs-top), var(--kit-bs-right), var(--kit-bs-bottom), var(--kit-bs-left), var(--kit-elevation), var(--kit-focus)',
  },
  focusRing: {
    '--kit-focus': {'default': '0 0 #0000', ':focus': 'var(--card-focus-box-shadow)'},
    'outline': 'none',
  },
})

function isShadowProp(prop: string): boolean {
  return prop === 'shadow' || prop.startsWith('border')
}

/**
 * Splits `props` into the layout props of the Studio kit and the rest, which are the DOM props.
 * `gap` is a layout prop only for the components that pass `gap: true`.
 */
export function splitLayoutProps<P extends object>(
  props: P,
  gap = false,
): {layout: LayoutProps & GapProps; rest: Record<string, unknown>} {
  const layout: Record<string, unknown> = {}
  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props)) {
    if (LAYOUT_PROPS.has(key) || (gap && GAP_PROPS.has(key))) layout[key] = value
    else rest[key] = value
  }
  return {layout, rest}
}

/** The styles of the layout props in `layout`, in a fixed order, so a call is deterministic. */
export function layoutStyles(layout: LayoutProps & GapProps, into: StyleXArg[] = []): StyleXArg[] {
  let shadowLayers = false
  const read = layout as Record<string, never>
  for (const [prop, channel, toCss] of [...ENTRIES, ...BORDER_ENTRIES]) {
    const value = read[prop]
    if (value === undefined || value === null) continue
    if (isShadowProp(prop)) shadowLayers = true
    addChannel(into, channel, value, toCss as (v: CssValue) => string)
  }
  if (shadowLayers && !into.includes(baseStyles.shadowLayers)) into.unshift(baseStyles.shadowLayers)
  return into
}
