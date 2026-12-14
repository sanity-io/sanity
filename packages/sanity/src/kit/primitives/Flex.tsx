import * as stylex from '@stylexjs/stylex'
import {type ElementType} from 'react'

import {
  baseStyles,
  flexParentStyles,
  type FlexAlign,
  type FlexDirection,
  type FlexJustify,
  type FlexParentProps,
  type FlexWrap,
  type GapProps,
  type LayoutProps,
} from './layout'
import {layoutElement} from './layoutElement'
import {type Responsive, type StyleXArg} from './responsive'
import {type KitOwnProps, type KitProps} from './types'

const styles = stylex.create({
  flex: {display: {'default': 'flex', ':where([hidden])': 'none'}},
  column: {flexDirection: 'column'},
  row: {flexDirection: 'row'},
  wrapCenter: {flexWrap: 'wrap', alignItems: 'center'},
})

export interface FlexOwnProps extends LayoutProps, GapProps, FlexParentProps, KitOwnProps {
  /** `align-items`, as in v4. `alignItems` (`ui5`) wins when both are set */
  align?: Responsive<FlexAlign>
  /** `justify-content`, as in v4. `justifyContent` (`ui5`) wins when both are set */
  justify?: Responsive<FlexJustify>
  /** `flex-direction`, as in v4. `flexDirection` (`ui5`) wins when both are set */
  direction?: Responsive<FlexDirection>
  /** `flex-wrap`, as in v4. `flexWrap` (`ui5`) wins when both are set */
  wrap?: Responsive<FlexWrap>
}

export type FlexProps<E extends ElementType = 'div'> = KitProps<FlexOwnProps, E>

/** The props every flex container component splits off before the layout props. */
export function splitFlexProps(props: object): {
  flexStyles: StyleXArg[]
  rest: Record<string, unknown>
} {
  const {
    align,
    justify,
    direction,
    wrap,
    alignItems,
    justifyContent,
    flexDirection,
    flexWrap,
    ...rest
  } = props as FlexOwnProps & Record<string, unknown>
  const flexStyles = flexParentStyles(
    {
      alignItems: alignItems ?? align,
      justifyContent: justifyContent ?? justify,
      flexDirection: flexDirection ?? direction,
      flexWrap: flexWrap ?? wrap,
    },
    [],
  )
  return {flexStyles, rest}
}

/**
 * A flex container (`display: flex`) with the kit's layout props.
 * @internal
 */
export function Flex<E extends ElementType = 'div'>(props: FlexProps<E>) {
  const {flexStyles, rest} = splitFlexProps(props)
  return layoutElement('Flex', 'div', [baseStyles.minSize, styles.flex, ...flexStyles], rest)
}

export {styles as flexStyles}
