import {Badge} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type ReactNode} from 'react'

import {badgeToneProps} from '../../ui-components/tones/tones'

/** @internal */
export type BetaBadgeProps = Omit<ComponentProps<'span'>, 'children' | 'ref'> & {
  children?: ReactNode
  /**
   * The v4 font size of the label. `0` is the compact badge, any other size the regular one.
   *
   * @defaultValue 1
   */
  fontSize?: number | number[]
}

/** @internal */
export function BetaBadge(props: BetaBadgeProps) {
  const {className, fontSize = 1, children = 'Beta', ...rest} = props
  const size = Array.isArray(fontSize) ? fontSize[0] : fontSize
  const {className: toneClassName} = badgeToneProps('primary')

  return (
    <Badge
      {...rest}
      {...badgeToneProps('primary')}
      className={clsx(toneClassName, className)}
      density={size === 0 ? 'compact' : 'regular'}
    >
      {children}
    </Badge>
  )
}
