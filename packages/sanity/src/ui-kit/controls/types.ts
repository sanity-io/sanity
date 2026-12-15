import {type ComponentProps, type ElementType, type JSX} from 'react'

import {type Radius} from '../props'

/** @public */
export type SelectableTone =
  | 'default'
  | 'neutral'
  | 'primary'
  | 'positive'
  | 'caution'
  | 'critical'
  | 'suggest'

/** @public */
export type ControlFontWeight = 'regular' | 'medium' | 'semibold' | 'bold'

/** @public */
export type ControlFlexJustify =
  | 'flex-start'
  | 'flex-end'
  | 'center'
  | 'space-between'
  | 'space-around'
  | 'space-evenly'

/** A value of the space or font size scale, or one per breakpoint */
export type ControlScale = number | readonly number[]

/** @public */
export type ControlRadius = Radius | readonly Radius[]

type TagType = keyof JSX.IntrinsicElements

type Assign<T extends object, U extends object> = Omit<T, keyof U> & U

/**
 * The props of the element or component passed to `as` (default: the component's own element),
 * with the component's own props assigned on top.
 */
export type PolymorphicProps<P extends object, E extends ElementType> = Assign<
  E extends TagType ? JSX.IntrinsicElements[E] : ComponentProps<E>,
  P & {as?: E}
>
