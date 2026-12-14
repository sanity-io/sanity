import * as stylex from '@stylexjs/stylex'
import {type ElementType} from 'react'

import {
  baseStyles,
  type FlexAlign,
  type FlexJustify,
  type GapProps,
  type LayoutProps,
} from './layout'
import {channels} from './layout.styles'
import {layoutElement} from './layoutElement'
import {addChannel, type Responsive, type StyleXArg} from './responsive'
import {type KitOwnProps, type KitProps} from './types'

const styles = stylex.create({
  grid: {display: {'default': 'grid', ':where([hidden])': 'none'}},
})

type GridTrack = 'auto' | 'min' | 'max' | 'fr'

export interface GridOwnProps extends LayoutProps, GapProps, KitOwnProps {
  /** `grid-auto-rows`, as in v4 */
  autoRows?: Responsive<GridTrack>
  /** `grid-auto-columns`, as in v4 */
  autoCols?: Responsive<GridTrack>
  /** `grid-auto-flow`, as in v4 */
  autoFlow?: Responsive<'row' | 'column' | 'row dense' | 'column dense' | 'dense'>
  gridAutoRows?: Responsive<GridTrack | (string & {})>
  gridAutoColumns?: Responsive<GridTrack | (string & {})>
  gridAutoFlow?: Responsive<'row' | 'column' | 'row dense' | 'column dense' | 'dense'>
  /** A number of equal columns (v4), or any `grid-template-columns` (`ui5`) */
  gridTemplateColumns?: Responsive<number | (string & {})>
  gridTemplateRows?: Responsive<string>
  alignItems?: Responsive<FlexAlign>
  justifyContent?: Responsive<FlexJustify>
}

export type GridProps<E extends ElementType = 'div'> = KitProps<GridOwnProps, E>

const asString = (value: string | number | boolean): string => String(value)
const asTrack = (value: string | number | boolean): string =>
  ({min: 'min-content', max: 'max-content', fr: 'minmax(0, 1fr)'})[String(value)] ?? String(value)
const asColumns = (value: string | number | boolean): string =>
  typeof value === 'number' ? `repeat(${value}, minmax(0, 1fr))` : String(value)

/**
 * A CSS grid with the kit's layout props.
 * @internal
 */
export function Grid<E extends ElementType = 'div'>(props: GridProps<E>) {
  const {
    autoRows,
    autoCols,
    autoFlow,
    gridAutoRows,
    gridAutoColumns,
    gridAutoFlow,
    gridTemplateColumns,
    gridTemplateRows,
    alignItems,
    justifyContent,
    ...rest
  } = props as GridOwnProps & Record<string, unknown>
  const grid: StyleXArg[] = [baseStyles.minSize, styles.grid]
  addChannel(grid, channels.gridTemplateColumns, gridTemplateColumns, asColumns)
  addChannel(grid, channels.gridTemplateRows, gridTemplateRows, asString)
  addChannel(grid, channels.gridAutoRows, gridAutoRows ?? autoRows, asTrack)
  addChannel(grid, channels.gridAutoColumns, gridAutoColumns ?? autoCols, asTrack)
  addChannel(grid, channels.gridAutoFlow, gridAutoFlow ?? autoFlow, asString)
  addChannel(grid, channels.alignItems, alignItems, asString)
  addChannel(grid, channels.justifyContent, justifyContent, asString)
  return layoutElement('Grid', 'div', grid, rest)
}
