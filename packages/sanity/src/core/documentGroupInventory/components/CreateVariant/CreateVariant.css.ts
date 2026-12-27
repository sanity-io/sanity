import {css} from '#styled-system/css'

export const inventoryContainerName = 'sanity-document-group-inventory'

/** The inset card holding the form. Its padding is set by the Card. */
export const createVariantCard = css({
  minWidth: 0,
})

/**
 * The header, the three fields and the actions, one step of the spacing scale apart. The header,
 * the field titles and the selects' borders share one left edge.
 */
export const createVariantStack = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--sui-space-4)',
})

/** Cancel and Create variant, at the right. */
export const createVariantActions = css({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 'var(--sui-space-2)',
})
