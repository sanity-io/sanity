import {Text} from '@astryxdesign/core/Text'
import {Tooltip} from '@astryxdesign/core/Tooltip'
import {useState} from 'react'

import {relativeDate} from './dates'

/**
 * "3 days ago" with the absolute date+time in a tooltip. "Now" is sampled
 * once per mount (lazy init — render-time Date.now() is impure under the
 * React Compiler); these views are short-lived enough that a ticking clock
 * isn't worth the re-renders.
 */
export function RelativeDate(props: {dateTime: string; size?: 0 | 1; muted?: boolean}) {
  const {dateTime, size = 1, muted} = props
  const [now] = useState(() => Date.now())
  return (
    <Tooltip content={new Date(dateTime).toLocaleString()}>
      <Text
        size={size === 0 ? 'xsm' : undefined}
        type={size === 0 ? undefined : 'supporting'}
        color={muted ? 'secondary' : undefined}
        as="div"
      >
        {relativeDate(dateTime, now)}
      </Text>
    </Tooltip>
  )
}
