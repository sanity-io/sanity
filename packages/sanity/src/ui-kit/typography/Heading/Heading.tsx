import {type ElementType} from 'react'

import {type Responsive} from '../../props'
import {headingSize} from '../fontSize.css'
import {type FontWeight, type HeadingSize, type Polymorphic, type TypographyProps} from '../types'
import {headingBase, headingWeight} from '../typography.css'
import {defineDefs, resolveTypography} from '../typographyClassNames'

const defs = defineDefs(headingSize)

/** @public */
export interface HeadingOwnProps extends TypographyProps {
  size?: Responsive<HeadingSize>
  /** The weight is `regular` (the theme's heading weight) unless set. */
  weight?: FontWeight
}

/** @public */
export type HeadingProps<E extends ElementType = 'h2'> = Polymorphic<HeadingOwnProps, E>

/**
 * A heading. `size` is independent of the element in `as`, which is `h2` by default.
 * @public
 */
export function Heading<E extends ElementType = 'h2'>({
  as,
  children,
  size = 2,
  ...props
}: HeadingProps<E>) {
  const {className, data, inner, rest, style} = resolveTypography(
    {...props, size},
    {
      base: headingBase,
      sizes: headingSize,
      weights: headingWeight,
      weight: 'regular',
      color: 'inherit',
    },
    defs,
  )
  const Component: ElementType = as || 'h2'

  return (
    <Component data-ui="Heading" {...data} {...rest} className={className} style={style}>
      {inner ? <span className={inner}>{children}</span> : children}
    </Component>
  )
}
