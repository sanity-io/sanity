import {type ReactNode} from 'react'
import {Box} from '@sanity/ui'

export const INCOMING_REFERENCES_ITEM_HEIGHT = 51
const INCOMING_REFERENCES_MAX_VISIBLE_ITEMS = 10

/** A list of incoming references as tall as its rows, up to ten, then it scrolls. */
export function IncomingReferencesListContainer(props: {$itemCount: number; children: ReactNode}) {
  const {$itemCount, children} = props
  return (
    <Box
      height={`${Math.min($itemCount, INCOMING_REFERENCES_MAX_VISIBLE_ITEMS) * INCOMING_REFERENCES_ITEM_HEIGHT}px`}
    >
      {children}
    </Box>
  )
}
