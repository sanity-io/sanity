import {Badge} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {badgeToneProps, type BadgeTone} from '../../../../ui-components/tones/tones'
import {statusBadge} from './StatusBadge.css'

type StatusBadgeProps = Omit<ComponentProps<typeof Badge<'span'>>, 'tone' | 'text' | 'children'> & {
  tone?: BadgeTone
  children: string
}

export function StatusBadge({tone, children, className, ...props}: StatusBadgeProps) {
  const toneProps = badgeToneProps(tone)
  return (
    <Badge
      {...props}
      {...toneProps}
      density="compact"
      className={clsx(statusBadge, toneProps.className, className)}
      text={children}
    />
  )
}
