import {type ElementType} from 'react'

import {type Responsive} from '../../props'
import {eyebrowSize} from '../fontSize.css'
import {type EyebrowSize, type Polymorphic, type TypographyProps} from '../types'
import {labelBase, labelWeight} from '../typography.css'
import {defineDefs, resolveTypography} from '../typographyClassNames'

const defs = defineDefs(eyebrowSize)

/** @public */
export interface EyebrowOwnProps extends TypographyProps {
  /** The scale of `ui5`'s `Eyebrow`: the sizes of `Label`, with ui5's line height and trim */
  size?: Responsive<EyebrowSize>
}

/** @public */
export type EyebrowProps<E extends ElementType = 'span'> = Polymorphic<EyebrowOwnProps, E>

/**
 * A short line of capitals that categorizes what follows.
 * @public
 */
export function Eyebrow<E extends ElementType = 'span'>({
  as,
  children,
  size = 2,
  ...props
}: EyebrowProps<E>) {
  const {className, data, inner, rest, style} = resolveTypography(
    {...props, size},
    {base: labelBase, sizes: eyebrowSize, weights: labelWeight, weight: 'regular'},
    defs,
  )
  const Component: ElementType = as || 'span'

  return (
    <Component data-ui="Eyebrow" {...data} {...rest} className={className} style={style}>
      {inner ? <span className={inner}>{children}</span> : children}
    </Component>
  )
}
