import {type ComponentPropsWithRef, type ElementType} from 'react'

import {
  type BorderProps,
  type FlexChildProps,
  type GapProps,
  type GridChildProps,
  type MarginProps,
  type OverflowProps,
  type PaddingProps,
  type PositionProps,
  type Responsive,
  type ShapeProps,
  type SizeProps,
  type SizingProps,
} from '../props'

/**
 * The props of `T` that `Props` does not name, with `Props` on top. `ref` is a regular prop.
 * @internal
 */
export type Polymorphic<T extends ElementType, Props extends object> = Props &
  Omit<ComponentPropsWithRef<T>, keyof Props>

/** @internal */
export type BoxDisplay =
  | 'none'
  | 'block'
  | 'inline-block'
  | 'inline'
  | 'flex'
  | 'inline-flex'
  | 'grid'
  | 'inline-grid'
  | 'contents'

/**
 * The props of every box-like component: spacing, size, overflow, flex and grid item placement,
 * position, borders, radius and shadow. Takes the `ui5` spellings and the v4 ones (`sizing`,
 * `height="fill"`, numeric `gridColumn`).
 * @internal
 */
export interface BoxOwnProps
  extends
    PaddingProps,
    MarginProps,
    SizeProps,
    OverflowProps,
    FlexChildProps,
    GridChildProps,
    PositionProps,
    BorderProps,
    ShapeProps,
    SizingProps {}

/** @internal */
export type FlexAlign = 'flex-start' | 'flex-end' | 'center' | 'baseline' | 'stretch'
/** @internal */
export type FlexJustify =
  | 'flex-start'
  | 'flex-end'
  | 'center'
  | 'space-between'
  | 'space-around'
  | 'space-evenly'
/** @internal */
export type FlexDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse'
/** @internal */
export type FlexWrap = 'wrap' | 'wrap-reverse' | 'nowrap'

/** @internal */
export interface FlexParentOwnProps {
  alignItems?: Responsive<FlexAlign>
  justifyContent?: Responsive<FlexJustify>
  flexDirection?: Responsive<FlexDirection>
  flexWrap?: Responsive<FlexWrap>
  /** v4 spelling of `alignItems` */
  align?: Responsive<FlexAlign>
  /** v4 spelling of `justifyContent` */
  justify?: Responsive<FlexJustify>
  /** v4 spelling of `flexDirection` */
  direction?: Responsive<FlexDirection>
  /** v4 spelling of `flexWrap` */
  wrap?: Responsive<FlexWrap>
}

/**
 * The props of a flex container, under the name `ui5` gives them
 *
 * @internal
 */
export type FlexParentProps = FlexParentOwnProps

/** @internal */
export interface GridParentOwnProps {
  alignItems?: Responsive<FlexAlign>
  justifyContent?: Responsive<FlexJustify>
  /** A track list, or a number of equal columns (`repeat(n, minmax(0, 1fr))`) */
  gridTemplateColumns?: Responsive<string | number>
  /** A track list, or a number of equal rows (`repeat(n, minmax(0, 1fr))`) */
  gridTemplateRows?: Responsive<string | number>
  gridAutoRows?: Responsive<string>
  gridAutoColumns?: Responsive<string>
  gridAutoFlow?: Responsive<'row' | 'column' | 'row dense' | 'column dense' | 'dense'>
  /** v4 spelling of `gridTemplateColumns` */
  columns?: Responsive<string | number>
  /** v4 spelling of `gridTemplateRows` */
  rows?: Responsive<string | number>
  /** v4 spelling of `gridAutoRows` (`auto`, `min`, `max`, `fr`) */
  autoRows?: Responsive<'auto' | 'min' | 'max' | 'fr'>
  /** v4 spelling of `gridAutoColumns` (`auto`, `min`, `max`, `fr`) */
  autoCols?: Responsive<'auto' | 'min' | 'max' | 'fr'>
  /** v4 spelling of `gridAutoFlow` */
  autoFlow?: Responsive<'row' | 'column' | 'row dense' | 'column dense' | 'dense'>
  /** v4 spelling of `columnGap` */
  gapX?: Responsive<GapProps['gap']>
  /** v4 spelling of `rowGap` */
  gapY?: Responsive<GapProps['gap']>
}
