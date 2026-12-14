import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

export const INCOMING_REFERENCES_ITEM_HEIGHT = 51
const INCOMING_REFERENCES_MAX_VISIBLE_ITEMS = 10

const styles = stylex.create({
  list: (height: number) => ({height}),
})

export function IncomingReferencesListContainer({
  itemCount,
  children,
}: {
  itemCount: number
  children: ReactNode
}) {
  return (
    <div
      {...stylex.props(
        styles.list(
          Math.min(itemCount, INCOMING_REFERENCES_MAX_VISIBLE_ITEMS) *
            INCOMING_REFERENCES_ITEM_HEIGHT,
        ),
      )}
    >
      {children}
    </div>
  )
}
