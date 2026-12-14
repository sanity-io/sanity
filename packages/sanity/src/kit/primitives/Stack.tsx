import * as stylex from '@stylexjs/stylex'
import {type ElementType} from 'react'

import {flexStyles, splitFlexProps, type FlexOwnProps} from './Flex'
import {baseStyles, type GapProps, type LayoutProps} from './layout'
import {layoutElement} from './layoutElement'
import {type KitOwnProps, type KitProps} from './types'

export interface StackOwnProps extends LayoutProps, GapProps, KitOwnProps {}

export type StackProps<E extends ElementType = 'div'> = KitProps<StackOwnProps, E>

const stackStyles = stylex.create({
  grid: {
    display: {'default': 'grid', ':where([hidden])': 'none'},
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridAutoRows: 'min-content',
  },
})

/**
 * Children one under the other, `gap` apart. As in v4 it is a CSS grid with one column that may
 * shrink and rows as high as their content, so in a container with a limited height the children
 * keep their height and overflow instead of shrinking and overlapping, as flex items would.
 * @internal
 */
export function Stack<E extends ElementType = 'div'>(props: StackProps<E>) {
  return layoutElement('Stack', 'div', [baseStyles.minSize, stackStyles.grid], props)
}

export interface InlineOwnProps extends LayoutProps, GapProps, KitOwnProps {}

export type InlineProps<E extends ElementType = 'div'> = KitProps<InlineOwnProps, E>

/** Children in a row that wraps, `gap` apart and centred on the cross axis. */
export function Inline<E extends ElementType = 'div'>(props: InlineProps<E>) {
  return layoutElement('Inline', 'div', [flexStyles.flex, flexStyles.wrapCenter], props)
}

export type VStackProps<E extends ElementType = 'div'> = KitProps<
  Pick<FlexOwnProps, 'gap'> & LayoutProps & KitOwnProps,
  E
>

/**
 * `ui5`'s `VStack`: a flex column. It takes the same props as `Flex`, and `flexDirection` is
 * always `column`.
 * @internal
 */
export function VStack<E extends ElementType = 'div'>(props: VStackProps<E>) {
  const {flexStyles: parent, rest} = splitFlexProps(props)
  return layoutElement(
    'VStack',
    'div',
    [baseStyles.minSize, flexStyles.flex, flexStyles.column, ...parent],
    rest,
  )
}

export type HStackProps<E extends ElementType = 'div'> = VStackProps<E>

/**
 * `ui5`'s `HStack`: an inline flex row that wraps, with its items centred. It takes the same
 * props as `Flex` to change that.
 */
export function HStack<E extends ElementType = 'div'>(props: HStackProps<E>) {
  const {flexStyles: parent, rest} = splitFlexProps(props)
  return layoutElement(
    'HStack',
    'div',
    [baseStyles.minSize, flexStyles.flex, hStack.inline, flexStyles.wrapCenter, ...parent],
    rest,
  )
}

const hStack = stylex.create({inline: {display: 'inline-flex'}})
