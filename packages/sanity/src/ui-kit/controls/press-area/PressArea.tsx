import {clsx} from 'clsx'
import {type ElementType} from 'react'

import {type PolymorphicProps} from '../types'
import {pressArea} from './PressArea.css'

/** @public */
export type PressAreaProps<E extends ElementType = 'button'> = PolymorphicProps<object, E>

/**
 * Makes its children one press target (a button, or a link with `as`) without styling it as a
 * button: it takes the font, color and alignment of its surroundings. The API of `ui5`'s
 * `PressArea`.
 *
 * @public
 */
export function PressArea<E extends ElementType = 'button'>(props: PressAreaProps<E>) {
  const {as, children, className, ...rest} = props as PressAreaProps
  const Component: ElementType = as || 'button'

  return (
    <Component data-ui="PressArea" {...rest} className={clsx(pressArea, className)}>
      {children}
    </Component>
  )
}
