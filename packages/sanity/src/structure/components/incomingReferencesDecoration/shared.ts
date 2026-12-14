import * as stylex from '@stylexjs/stylex'

export const INCOMING_REFERENCES_ITEM_HEIGHT = 51
const INCOMING_REFERENCES_MAX_VISIBLE_ITEMS = 10

const styles = stylex.create({
  listContainer: (height: number) => ({height}),
})

export function incomingReferencesListContainerStyle(itemCount: number) {
  return styles.listContainer(
    Math.min(itemCount, INCOMING_REFERENCES_MAX_VISIBLE_ITEMS) * INCOMING_REFERENCES_ITEM_HEIGHT,
  )
}
