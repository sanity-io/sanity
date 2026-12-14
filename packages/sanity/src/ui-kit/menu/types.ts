import {type ComponentPropsWithRef, type ElementType} from 'react'

/**
 * Props of a component that renders `E` (its `as` prop, a tag or a component), and takes the
 * props of `E` besides its own.
 *
 * @public
 */
export type PolymorphicProps<Own, E extends ElementType> = Own & {as?: E} & Omit<
    ComponentPropsWithRef<E>,
    keyof Own | 'as'
  >

/**
 * The tones a menu row can have. `neutral` is painted as `default`, as the Sanity theme has no
 * separate neutral surface.
 *
 * @public
 */
export type MenuTone =
  | 'default'
  | 'neutral'
  | 'primary'
  | 'positive'
  | 'caution'
  | 'critical'
  | 'suggest'
