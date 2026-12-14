import * as free from './free.css'
import * as layout from './layout.css'
import {
  type AliasPropDef,
  type FreePropDef,
  type PropDefs,
  type Responsive,
  toGridAutoTrack,
  toGridLine,
  toGridTemplate,
  toHeight,
  toInlineSpace,
  toPx,
  toSpace,
} from './resolve'
import * as shape from './shape.css'
import * as space from './space.css'

/** @internal */
export type Space = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
/** @internal */
export type SpaceAutoNegative = Space | -1 | -2 | -3 | -4 | -5 | -6 | -7 | -8 | -9 | 'auto'
/** @internal */
export type Radius = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 'full'
/** @internal */
export type Shadow = 0 | 1 | 2 | 3 | 4 | 5

/** @internal */
export interface PaddingProps {
  padding?: Responsive<Space>
  paddingX?: Responsive<Space>
  paddingY?: Responsive<Space>
  paddingTop?: Responsive<Space>
  paddingRight?: Responsive<Space>
  paddingBottom?: Responsive<Space>
  paddingLeft?: Responsive<Space>
}

/** @internal */
export interface MarginProps {
  margin?: Responsive<SpaceAutoNegative>
  marginX?: Responsive<SpaceAutoNegative>
  marginY?: Responsive<SpaceAutoNegative>
  marginTop?: Responsive<SpaceAutoNegative>
  marginRight?: Responsive<SpaceAutoNegative>
  marginBottom?: Responsive<SpaceAutoNegative>
  marginLeft?: Responsive<SpaceAutoNegative>
}

/** @internal */
export interface GapProps {
  gap?: Responsive<Space | 'inherit'>
  rowGap?: Responsive<Space | 'inherit'>
  columnGap?: Responsive<Space | 'inherit'>
}

type Overflow = 'visible' | 'hidden' | 'auto' | 'scroll' | 'clip'

/** @internal */
export interface OverflowProps {
  overflow?: Responsive<Overflow>
  overflowX?: Responsive<Overflow>
  overflowY?: Responsive<Overflow>
}

type Size = string | number

/** @internal */
export interface SizeProps {
  width?: Responsive<Size>
  minWidth?: Responsive<Size>
  maxWidth?: Responsive<Size>
  height?: Responsive<Size>
  minHeight?: Responsive<Size>
  maxHeight?: Responsive<Size>
}

/** @internal */
export interface FlexChildProps {
  flex?: Responsive<string | number>
  flexGrow?: Responsive<string | number>
  flexShrink?: Responsive<string | number>
  flexBasis?: Responsive<string | number>
  alignSelf?: Responsive<'auto' | 'flex-start' | 'flex-end' | 'center' | 'baseline' | 'stretch'>
}

/** @internal */
export interface GridChildProps {
  gridColumn?: Responsive<string | number>
  gridColumnStart?: Responsive<string | number>
  gridColumnEnd?: Responsive<string | number>
  gridRow?: Responsive<string | number>
  gridRowStart?: Responsive<string | number>
  gridRowEnd?: Responsive<string | number>
}

/** @internal */
export interface ShapeProps {
  radius?: Responsive<Radius>
  shadow?: Responsive<Shadow>
}

/** @internal */
export interface BorderProps {
  border?: Responsive<boolean>
  borderTop?: Responsive<boolean>
  borderRight?: Responsive<boolean>
  borderBottom?: Responsive<boolean>
  borderLeft?: Responsive<boolean>
}

/** @internal */
export interface PositionProps {
  position?: Responsive<'static' | 'relative' | 'absolute' | 'fixed' | 'sticky'>
  inset?: Responsive<Space | 'auto'>
  top?: Responsive<Space | 'auto'>
  right?: Responsive<Space | 'auto'>
  bottom?: Responsive<Space | 'auto'>
  left?: Responsive<Space | 'auto'>
  zIndex?: Responsive<number>
}

/**
 * The v4 `sizing` prop of `Box`: `border` is `box-sizing: border-box`.
 * @internal
 */
export interface SizingProps {
  sizing?: Responsive<'content' | 'border'>
}

function freeDef(
  vars: readonly string[],
  classes: readonly string[],
  toCss?: FreePropDef['toCss'],
): FreePropDef {
  return {vars, classes, toCss}
}

/** A prop of the space scale: its value is set inline as the CSS variable of the step */
function spaceDef(vars: readonly string[], classes: readonly string[]): FreePropDef {
  return freeDef(vars, classes, toSpace)
}

/** @internal */
export const paddingDefs: PropDefs = {
  padding: spaceDef(space.paddingVars, space.padding),
  paddingX: spaceDef(space.paddingXVars, space.paddingX),
  paddingY: spaceDef(space.paddingYVars, space.paddingY),
  paddingTop: spaceDef(space.paddingTopVars, space.paddingTop),
  paddingRight: spaceDef(space.paddingRightVars, space.paddingRight),
  paddingBottom: spaceDef(space.paddingBottomVars, space.paddingBottom),
  paddingLeft: spaceDef(space.paddingLeftVars, space.paddingLeft),
}

/** @internal */
export const marginDefs: PropDefs = {
  margin: spaceDef(space.marginVars, space.margin),
  marginX: spaceDef(space.marginXVars, space.marginX),
  marginY: spaceDef(space.marginYVars, space.marginY),
  marginTop: spaceDef(space.marginTopVars, space.marginTop),
  marginRight: spaceDef(space.marginRightVars, space.marginRight),
  marginBottom: spaceDef(space.marginBottomVars, space.marginBottom),
  marginLeft: spaceDef(space.marginLeftVars, space.marginLeft),
}

/** @internal */
export const gapDefs: PropDefs = {
  gap: spaceDef(space.gapVars, space.gap),
  rowGap: spaceDef(space.rowGapVars, space.rowGap),
  columnGap: spaceDef(space.columnGapVars, space.columnGap),
}

/** @internal */
export const overflowDefs: PropDefs = {
  overflow: layout.overflow,
  overflowX: layout.overflowX,
  overflowY: layout.overflowY,
}

/** @internal */
export const sizeDefs: PropDefs = {
  width: freeDef(free.widthVars, free.width, toPx),
  minWidth: freeDef(free.minWidthVars, free.minWidth, toPx),
  maxWidth: freeDef(free.maxWidthVars, free.maxWidth, toPx),
  height: freeDef(free.heightVars, free.height, toHeight),
  minHeight: freeDef(free.minHeightVars, free.minHeight, toPx),
  maxHeight: freeDef(free.maxHeightVars, free.maxHeight, toPx),
}

/** @internal */
export const flexChildDefs: PropDefs = {
  flex: freeDef(free.flexVars, free.flex),
  flexGrow: freeDef(free.flexGrowVars, free.flexGrow),
  flexShrink: freeDef(free.flexShrinkVars, free.flexShrink),
  flexBasis: freeDef(free.flexBasisVars, free.flexBasis, toPx),
  alignSelf: layout.alignSelf,
}

/** @internal */
export const flexParentDefs: PropDefs = {
  flexDirection: layout.flexDirection,
  flexWrap: layout.flexWrap,
  alignItems: layout.alignItems,
  justifyContent: layout.justifyContent,
}

/** @internal */
export const gridParentDefs: PropDefs = {
  gridTemplateColumns: freeDef(
    free.gridTemplateColumnsVars,
    free.gridTemplateColumns,
    toGridTemplate,
  ),
  gridTemplateRows: freeDef(free.gridTemplateRowsVars, free.gridTemplateRows, toGridTemplate),
  gridAutoRows: freeDef(free.gridAutoRowsVars, free.gridAutoRows, toGridAutoTrack),
  gridAutoColumns: freeDef(free.gridAutoColumnsVars, free.gridAutoColumns, toGridAutoTrack),
  gridAutoFlow: freeDef(free.gridAutoFlowVars, free.gridAutoFlow),
}

/** @internal */
export const gridChildDefs: PropDefs = {
  gridColumn: freeDef(free.gridColumnVars, free.gridColumn, toGridLine),
  gridColumnStart: freeDef(free.gridColumnStartVars, free.gridColumnStart),
  gridColumnEnd: freeDef(free.gridColumnEndVars, free.gridColumnEnd),
  gridRow: freeDef(free.gridRowVars, free.gridRow, toGridLine),
  gridRowStart: freeDef(free.gridRowStartVars, free.gridRowStart),
  gridRowEnd: freeDef(free.gridRowEndVars, free.gridRowEnd),
}

/** @internal */
export function aliasDef(alias: string, toValue?: AliasPropDef['toValue']): AliasPropDef {
  return {alias, toValue}
}

/**
 * The v4 spellings of `Flex`: `align`, `justify`, `direction` and `wrap`.
 * @internal
 */
export const flexAliasDefs: PropDefs = {
  align: aliasDef('alignItems'),
  justify: aliasDef('justifyContent'),
  direction: aliasDef('flexDirection'),
  wrap: aliasDef('flexWrap'),
}

/**
 * The v4 spellings of `Grid`: `columns` and `rows` (also v4's `gridTemplateColumns` numbers),
 * `autoRows`, `autoCols`, `autoFlow`, `gapX` and `gapY`.
 * @internal
 */
export const gridAliasDefs: PropDefs = {
  columns: aliasDef('gridTemplateColumns'),
  rows: aliasDef('gridTemplateRows'),
  autoRows: aliasDef('gridAutoRows'),
  autoCols: aliasDef('gridAutoColumns'),
  autoFlow: aliasDef('gridAutoFlow'),
  gapX: aliasDef('columnGap'),
  gapY: aliasDef('rowGap'),
}

/** @internal */
export const displayDefs: PropDefs = {display: layout.display}

/** @internal */
export const positionDefs: PropDefs = {
  position: layout.position,
  inset: spaceDef(space.insetVars, space.inset),
  top: spaceDef(space.topVars, space.top),
  right: spaceDef(space.rightVars, space.right),
  bottom: spaceDef(space.bottomVars, space.bottom),
  left: spaceDef(space.leftVars, space.left),
  zIndex: freeDef(free.zIndexVars, free.zIndex),
}

/** @internal */
export const sizingDefs: PropDefs = {sizing: layout.sizing}

/** @internal */
export const borderDefs: PropDefs = {
  border: shape.border,
  borderTop: shape.borderTop,
  borderRight: shape.borderRight,
  borderBottom: shape.borderBottom,
  borderLeft: shape.borderLeft,
}

/** `max-width` from the theme's container scale, `'auto'` for none. @internal */
export const containerDefs: PropDefs = {container: layout.container}

/** The negative margin of a v4 `Inline` root and the padding of its children. @internal */
export const inlineGapDefs: PropDefs = {
  inlineGap: freeDef(space.inlineGapVars, space.inlineGap, toInlineSpace),
}

/** @internal */
export const textAlignDefs: PropDefs = {textAlign: layout.textAlign}

/** @internal */
export const shapeDefs: PropDefs = {radius: shape.radius, shadow: shape.shadow}

/**
 * The props every box-like kit component takes (Box, Flex, Grid, Stack, Card, …): spacing, size,
 * overflow, flex and grid child placement, display, position, borders, radius and shadow.
 * @internal
 */
export const boxDefs: PropDefs = {
  ...paddingDefs,
  ...marginDefs,
  ...sizeDefs,
  ...overflowDefs,
  ...flexChildDefs,
  ...gridChildDefs,
  ...displayDefs,
  ...positionDefs,
  ...sizingDefs,
  ...borderDefs,
  ...shapeDefs,
}
