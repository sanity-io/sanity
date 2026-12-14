import {type ElementType} from 'react'

import {type Responsive} from '../../props'
import {labelSize} from '../fontSize.css'
import {type FontWeight, type LabelSize, type Polymorphic, type TypographyProps} from '../types'
import {labelBase, labelWeight} from '../typography.css'
import {defineDefs, resolveTypography} from '../typographyClassNames'

const defs = defineDefs(labelSize)

/** @public */
export interface LabelOwnProps extends TypographyProps {
  size?: Responsive<LabelSize>
  weight?: FontWeight
}

/** @public */
export type LabelProps<E extends ElementType = 'div'> = Polymorphic<LabelOwnProps, E>

/**
 * Typographic labels, in capitals. Like v4's `Label` they are trimmed unless `trim={false}`.
 * @public
 */
export function Label<E extends ElementType = 'div'>({
  as,
  children,
  size = 2,
  trim = true,
  ...props
}: LabelProps<E>) {
  const {className, data, inner, rest, style} = resolveTypography(
    {...props, size, trim},
    {base: labelBase, sizes: labelSize, weights: labelWeight, weight: 'regular', color: 'inherit'},
    defs,
  )
  const Component: ElementType = as || 'div'

  return (
    <Component data-ui="Label" {...data} {...rest} className={className} style={style}>
      {inner ? <span className={inner}>{children}</span> : children}
    </Component>
  )
}
