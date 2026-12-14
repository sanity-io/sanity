import * as free from './free.css'
import * as layout from './layout.css'
import {type FreePropDef, type PropDefs, type Responsive, toPx} from './resolve'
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
  gap?: Responsive<Space>
  rowGap?: Responsive<Space>
  columnGap?: Responsive<Space>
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

function freeDef(
  vars: readonly string[],
  classes: readonly string[],
  toCss?: FreePropDef['toCss'],
): FreePropDef {
  return {vars, classes, toCss}
}

/** @internal */
export const paddingDefs: PropDefs = {
  padding: space.padding,
  paddingX: space.paddingX,
  paddingY: space.paddingY,
  paddingTop: space.paddingTop,
  paddingRight: space.paddingRight,
  paddingBottom: space.paddingBottom,
  paddingLeft: space.paddingLeft,
}

/** @internal */
export const marginDefs: PropDefs = {
  margin: space.margin,
  marginX: space.marginX,
  marginY: space.marginY,
  marginTop: space.marginTop,
  marginRight: space.marginRight,
  marginBottom: space.marginBottom,
  marginLeft: space.marginLeft,
}

/** @internal */
export const gapDefs: PropDefs = {
  gap: space.gap,
  rowGap: space.rowGap,
  columnGap: space.columnGap,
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
  height: freeDef(free.heightVars, free.height, toPx),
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
  gridTemplateColumns: freeDef(free.gridTemplateColumnsVars, free.gridTemplateColumns),
  gridTemplateRows: freeDef(free.gridTemplateRowsVars, free.gridTemplateRows),
  gridAutoRows: freeDef(free.gridAutoRowsVars, free.gridAutoRows),
  gridAutoColumns: freeDef(free.gridAutoColumnsVars, free.gridAutoColumns),
  gridAutoFlow: freeDef(free.gridAutoFlowVars, free.gridAutoFlow),
}

/** @internal */
export const gridChildDefs: PropDefs = {
  gridColumn: freeDef(free.gridColumnVars, free.gridColumn),
  gridColumnStart: freeDef(free.gridColumnStartVars, free.gridColumnStart),
  gridColumnEnd: freeDef(free.gridColumnEndVars, free.gridColumnEnd),
  gridRow: freeDef(free.gridRowVars, free.gridRow),
  gridRowStart: freeDef(free.gridRowStartVars, free.gridRowStart),
  gridRowEnd: freeDef(free.gridRowEndVars, free.gridRowEnd),
}

/** @internal */
export const displayDefs: PropDefs = {display: layout.display}

/** @internal */
export const positionDefs: PropDefs = {position: layout.position}

/** @internal */
export const textAlignDefs: PropDefs = {textAlign: layout.textAlign}

/** @internal */
export const shapeDefs: PropDefs = {radius: shape.radius, shadow: shape.shadow}

/**
 * The props every box-like kit component takes (Box, Flex, Grid, Stack, Card, …): spacing, size,
 * overflow, flex and grid child placement, display and position.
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
}
