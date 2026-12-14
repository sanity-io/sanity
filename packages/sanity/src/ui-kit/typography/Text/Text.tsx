import {type ElementType} from 'react'

import {type Responsive} from '../../props'
import {textSize} from '../fontSize.css'
import {type Polymorphic, type TextSize, type FontWeight, type TypographyProps} from '../types'
import {textBase, textWeight} from '../typography.css'
import {defineDefs, resolveTypography} from '../typographyClassNames'

const defs = defineDefs(textSize)

/** @public */
export interface TextOwnProps extends TypographyProps {
  size?: Responsive<TextSize>
  weight?: FontWeight
}

/** @public */
export type TextProps<E extends ElementType = 'span'> = Polymorphic<TextOwnProps, E>

/**
 * Body text. Takes the props of `ui5`'s `Text`, and the v4 spellings (`accent`,
 * `textOverflow="ellipsis"`).
 * @public
 */
export function Text<E extends ElementType = 'span'>({
  as,
  children,
  size = 2,
  ...props
}: TextProps<E>) {
  const {className, data, inner, rest, style} = resolveTypography(
    {...props, size},
    {base: textBase, sizes: textSize, weights: textWeight, weight: 'regular'},
    defs,
  )
  const Component: ElementType = as || 'span'

  return (
    <Component data-ui="Text" {...data} {...rest} className={className} style={style}>
      {inner ? <span className={inner}>{children}</span> : children}
    </Component>
  )
}
