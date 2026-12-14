import {css} from '#styled-system/css'

/** Set inline by `NewDocumentButton` for the list of the popover */
export const itemHeightVar = '--new-document-item-height'
export const maxItemsVar = '--new-document-max-items'

export const popover = css({
  '& [data-ui="Popover__wrapper"]': {
    width: '320px',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '{radii.3}',
    position: 'relative',
    overflow: 'clip',
  },
})

// We are using `flex-start` to make sure that the dialogs doesn't jump around when
// the content changes. This is because the dialog is centered by default, and
// when the content changes, the dialog will jump to the center of the screen.
export const dialog = css({
  '& [data-ui="DialogCard"]': {
    justifyContent: 'flex-start',
  },
})

export const headerCard = css({
  minHeight: 'max-content',
})

// The max height of the list is the height of the list items multiplied by the max number of items.
export const popoverList = css({
  '--list-padding': '0.5rem',

  'position': 'relative',
  'maxHeight': `calc(var(${itemHeightVar}) * var(${maxItemsVar}) + var(--list-padding))`,
  'minHeight': `calc(var(${itemHeightVar}) * 1)`,
})
