import {type CSSProperties} from 'react'

import {Box} from '../../../ui-kit'
import {incomingReferencesListContainer} from './shared.css'

export const INCOMING_REFERENCES_ITEM_HEIGHT = 51
const INCOMING_REFERENCES_MAX_VISIBLE_ITEMS = 10

export function IncomingReferencesListContainer(props: {
  $itemCount: number
  children?: React.ReactNode
}) {
  const {$itemCount, children} = props
  const height =
    Math.min($itemCount, INCOMING_REFERENCES_MAX_VISIBLE_ITEMS) * INCOMING_REFERENCES_ITEM_HEIGHT

  return (
    <Box
      className={incomingReferencesListContainer}
      style={{'--incoming-references-list-height': `${height}px`} as CSSProperties}
    >
      {children}
    </Box>
  )
}
