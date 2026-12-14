import {useState} from 'react'
import {Box, PressArea, Text, Tooltip} from '@sanity/ui'

import {relativeDate} from './dates'

/**
 * "3 days ago" with the absolute date+time in a tooltip. "Now" is sampled
 * once per mount (lazy init — render-time Date.now() is impure under the
 * React Compiler); these views are short-lived enough that a ticking clock
 * isn't worth the re-renders.
 */
export function RelativeDate(props: {
  dateTime: string
  size?: 0 | 1
  muted?: boolean
  /** Inside a button, where a tooltip trigger (itself a button) cannot nest: use the native title. */
  inButton?: boolean
}) {
  const {dateTime, size = 1, muted, inButton} = props
  const [now] = useState(() => Date.now())
  if (inButton) {
    return (
      <Text
        size={size}
        muted={muted}
        as="div"
        trim={true}
        title={new Date(dateTime).toLocaleString()}
      >
        {relativeDate(dateTime, now)}
      </Text>
    )
  }
  return (
    <Tooltip
      content={
        <Box padding={2}>
          <Text size={1} as="div" trim={true}>
            {new Date(dateTime).toLocaleString()}
          </Text>
        </Box>
      }
    >
      {/* A tooltip needs a focusable trigger; the date itself is plain text */}
      <PressArea>
        <Text size={size} muted={muted} as="div" trim={true}>
          {relativeDate(dateTime, now)}
        </Text>
      </PressArea>
    </Tooltip>
  )
}
