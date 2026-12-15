import {clsx} from 'clsx'
import {type ElementType} from 'react'

import {type Polymorphic} from '../types'
import {visibleOnFocus, visuallyHidden} from './VisuallyHidden.css'

/** @public */
export interface VisuallyHiddenOwnProps {
  /** Makes the element visible while it has keyboard focus */
  visibleOnFocus?: boolean
}

/** @public */
export type VisuallyHiddenProps<E extends ElementType = 'span'> = Polymorphic<
  VisuallyHiddenOwnProps,
  E
>

/**
 * Content for assistive technology only: it takes no space and shows nothing.
 * @public
 */
export function VisuallyHidden<E extends ElementType = 'span'>({
  as,
  children,
  className,
  visibleOnFocus: isVisibleOnFocus,
  ...props
}: VisuallyHiddenProps<E>) {
  const Component: ElementType = as || 'span'

  return (
    <Component
      data-ui="VisuallyHidden"
      {...props}
      className={clsx(isVisibleOnFocus ? visibleOnFocus : visuallyHidden, className)}
    >
      {children}
    </Component>
  )
}
