import {type StyleXStyles} from '@stylexjs/stylex'
import {type ComponentProps, type ElementType, type JSX} from 'react'

import {type StyleXArg} from '../sx'

export type TagType = keyof JSX.IntrinsicElements

type PropsOf<E extends ElementType> = E extends TagType
  ? JSX.IntrinsicElements[E]
  : ComponentProps<E>

/**
 * The props of a polymorphic kit component: its own props (`Own`), then the props of the element
 * or component `as` renders, minus the ones `Own` replaces. The same shape as `@sanity/ui` v4's
 * `Props`, so a call site's `as` keeps type checking.
 */
export type KitProps<Own extends object, E extends ElementType> = Omit<
  PropsOf<E>,
  keyof Own | 'as'
> &
  Own & {as?: E}

/** Props every kit component takes. */
export interface KitOwnProps {
  /**
   * StyleX styles from the caller, applied after the component's own. A style with a
   * pseudo-element key (`::before`) is accepted too: `StyleXStyles` rejects it.
   */
  xstyle?: StyleXStyles | StyleXArg
}

/**
 * Card tones and the tone a component can resolve to. `neutral` has the same colours as `default`.
 * @internal
 */
export type CardTone =
  | 'default'
  | 'transparent'
  | 'neutral'
  | 'primary'
  | 'suggest'
  | 'positive'
  | 'caution'
  | 'critical'
  | 'inherit'

export type StateTone =
  | 'default'
  | 'neutral'
  | 'primary'
  | 'suggest'
  | 'positive'
  | 'caution'
  | 'critical'

export type ColorScheme = 'light' | 'dark'
