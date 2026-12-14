import {clsx} from 'clsx'
import {type ElementType} from 'react'

import {
  type FlexChildProps,
  type GridChildProps,
  type MarginProps,
  type OverflowProps,
  type PaddingProps,
  type Radius,
  type Responsive,
  shapeDefs,
  boxDefs,
  type SizeProps,
} from '../../props'
import {type TextSize} from '../../typography'
import {resolveKitProps} from '../../typography/resolveKitProps'
import {Text} from '../../typography/Text/Text'
import {type Polymorphic} from '../types'
import {badge, tone as toneClasses} from './Badge.css'

const defs = {...boxDefs, radius: shapeDefs.radius}

/** @public */
export type BadgeTone =
  | 'default'
  | 'neutral'
  | 'primary'
  | 'suggest'
  | 'positive'
  | 'caution'
  | 'critical'

/** @public */
export interface BadgeOwnProps
  extends PaddingProps, MarginProps, SizeProps, OverflowProps, FlexChildProps, GridChildProps {
  /** The text size of the label, on the text scale */
  fontSize?: Responsive<TextSize>
  /** @deprecated No longer used in v4 */
  mode?: never
  radius?: Responsive<Radius>
  tone?: BadgeTone
}

/** @public */
export type BadgeProps<E extends ElementType = 'div'> = Polymorphic<BadgeOwnProps, E>

/**
 * Badges tag resources: a short label on a tone's background.
 * @public
 */
export function Badge<E extends ElementType = 'div'>({
  as,
  children,
  fontSize = 1,
  padding = 1,
  radius = 'full',
  tone = 'default',
  ...props
}: BadgeProps<E>) {
  const {className, rest, style} = resolveKitProps({...props, padding, radius}, defs)
  const Component: ElementType = as || 'div'

  return (
    <Component
      data-ui="Badge"
      data-tone={tone}
      {...rest}
      className={clsx(badge, toneClasses[tone], className)}
      style={style}
    >
      <Text as="div" size={fontSize} trim>
        {children}
      </Text>
    </Component>
  )
}
