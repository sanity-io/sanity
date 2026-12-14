import {type ComponentPropsWithRef, type ElementType, type ReactNode} from 'react'

/**
 * An element type, its own props, and the props of the element it renders (`as`).
 * @internal
 */
export type Polymorphic<Own, E extends ElementType> = Own & {
  /** HTML element or component to render */
  as?: E
  children?: ReactNode
} & Omit<ComponentPropsWithRef<E>, keyof Own | 'as' | 'children'>
