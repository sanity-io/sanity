import {Badge} from '@astryxdesign/core/Badge'
import {type HTMLAttributes, type ReactNode} from 'react'

/** @internal */
export interface BetaBadgeProps {
  /** Label font size, as a theme label size index. */
  fontSize?: number
  children?: ReactNode
}

/** @internal */
export function BetaBadge(
  props: BetaBadgeProps & Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'title'>,
) {
  const {fontSize, children = 'Beta', style, ...rest} = props

  return (
    <Badge
      {...rest}
      label={children}
      style={
        fontSize === undefined
          ? style
          : {fontSize: `var(--sanity-font-label-${fontSize}-font-size)`, ...style}
      }
      variant="info"
    />
  )
}
