import {type ComponentType, type ElementType, type SVGProps} from 'react'

import {Button, type ButtonOwnProps} from '../button/Button'
import {type PolymorphicProps} from '../types'

/** @public */
export type IconButtonOwnProps = Pick<
  ButtonOwnProps,
  'density' | 'fullWidth' | 'level' | 'loading' | 'tone'
> & {
  /**
   * Accessible name for the button.
   * @remarks Because an icon button has no visible text, this is required.
   */
  'aria-label': string
  /** The icon to render */
  'icon': ComponentType<SVGProps<SVGSVGElement>>
}

/** @public */
export type IconButtonProps<E extends ElementType = 'button'> = PolymorphicProps<
  IconButtonOwnProps,
  E
>

/**
 * A button that shows only an icon, with the API of `ui5`'s `IconButton`: `level` (default
 * `primary`), `tone`, `density` and `loading`.
 *
 * @public
 */
export function IconButton<E extends ElementType = 'button'>(props: IconButtonProps<E>) {
  const {icon, level = 'primary', ...rest} = props as IconButtonProps

  return <Button data-ui="IconButton" {...rest} icon={icon} level={level} />
}
