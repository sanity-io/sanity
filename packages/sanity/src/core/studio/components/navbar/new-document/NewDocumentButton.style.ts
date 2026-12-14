import * as stylex from '@stylexjs/stylex'

export const styles = stylex.create({
  popover: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'clip',
    position: 'relative',
    width: 320,
  },
  // `flex-start` keeps the dialog from jumping around when the content changes: the dialog is
  // centered by default, so a change in height would move its content.
  dialog: {
    justifyContent: 'flex-start',
  },
  headerCard: {
    minHeight: 'max-content',
  },
  // The list is as high as `maxDisplayedItems` items plus its padding.
  list: (itemHeight: number, maxDisplayedItems: number) => ({
    maxHeight: `calc(${itemHeight * maxDisplayedItems}px + 0.5rem)`,
    minHeight: itemHeight,
    position: 'relative',
  }),
})
