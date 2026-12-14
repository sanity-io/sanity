import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {Box} from '../../../kit'

export const INCOMING_REFERENCES_ITEM_HEIGHT = 51
const INCOMING_REFERENCES_MAX_VISIBLE_ITEMS = 10

const styles = stylex.create({
  listContainer: (height: number) => ({height}),
})

export function IncomingReferencesListContainer(props: {$itemCount: number; children?: ReactNode}) {
  const {$itemCount, children} = props
  const height =
    Math.min($itemCount, INCOMING_REFERENCES_MAX_VISIBLE_ITEMS) * INCOMING_REFERENCES_ITEM_HEIGHT

  return <Box xstyle={styles.listContainer(height)}>{children}</Box>
}
