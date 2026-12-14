import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {toneClassName} from '../../../../ui-components/tones/tones'
import {threadCard} from './ThreadCard.css'

/** The surface of a comment thread. */
export function ThreadCard({className, ...props}: ComponentProps<typeof Box>) {
  return (
    <Box
      padding={3}
      radius={3}
      {...props}
      className={clsx(toneClassName('default'), threadCard, className)}
    />
  )
}
