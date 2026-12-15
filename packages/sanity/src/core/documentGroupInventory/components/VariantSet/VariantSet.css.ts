import {css} from '#styled-system/css'

import {inventoryContainerName} from '../CreateVariant/CreateVariant.css'
import {SELECTION} from './selectionTokens'

/**
 * The width of the selection checkbox, the size of a `@sanity/ui` checkbox.
 *
 * @internal
 */
export const CHECKBOX_COLUMN_WIDTH = 17

/**
 * The status mark column at the row's right edge, for group marks (the Published disc, the Draft
 * ring, a release bolt or clock) and row marks (the variant diamond) alike, so they line up down the
 * panel. The 21px slot of the navbar menus' icon column.
 *
 * @internal
 */
export const MARK_COLUMN_WIDTH = 21

/**
 * The presence column, just before the mark column, for the avatars of the people who have a
 * version open. It is as wide as the most it holds: two size 0 avatars, or the count of the rest
 * and one avatar. It is reserved on every row, so a row does not move when someone opens it.
 *
 * @internal
 */
export const PRESENCE_COLUMN_WIDTH = 40

/** `${space[2]}px` */
export const space2Var = '--variant-set-space-2'
/** `${space[3]}px` */
export const space3Var = '--variant-set-space-3'
/** `color.border` */
export const borderColorVar = '--variant-set-border-color'

export const variantSet = css({
  '--inventory-row-padding': `var(${space3Var})`,
  '--inventory-column-gap': `var(${space2Var})`,
  // Card (via Box) sets display: block under `&:not([hidden])` (0,2,0); three classes win cleanly
  '&&&': {
    display: 'grid',
  },
  // A Draft set that exists only for the ghost row of a draft not created yet: one dashed outline
  // around its header and the ghost row together, drawn over them (the sticky header would paint
  // over an outline on the set itself). The header and row drop their own outlines inside it.
  '&[data-ghost-set]': {
    position: 'relative',
  },
  '&[data-ghost-set]::after': {
    content: '""',
    position: 'absolute',
    inset: 0,
    zIndex: 3,
    border: `1px dashed ${SELECTION.openBackground}`,
    pointerEvents: 'none',
  },
  'gridTemplateColumns': `[row-start] var(--inventory-row-padding) [check-start] ${CHECKBOX_COLUMN_WIDTH}px [check-end] var(--inventory-column-gap) [text-start] minmax(0, 1fr) [text-end] var(--inventory-column-gap) [presence-start] ${PRESENCE_COLUMN_WIDTH}px [presence-end mark-start] ${MARK_COLUMN_WIDTH}px [mark-end] var(--inventory-row-padding) [row-end]`,
  "&[data-selectable='false']": {
    gridTemplateColumns: `[row-start] var(--inventory-row-padding) [text-start] minmax(0, 1fr) [text-end] var(--inventory-column-gap) [presence-start] ${PRESENCE_COLUMN_WIDTH}px [presence-end mark-start] ${MARK_COLUMN_WIDTH}px [mark-end] var(--inventory-row-padding) [row-end]`,
  },
  // Below this the row's own padding would leave the text column less than its 140px, so the row
  // gives up some of its padding before the text gives up any width.
  [`@container ${inventoryContainerName} (width < 240px)`]: {
    '--inventory-row-padding': `var(${space2Var})`,
  },
  '* + &': {
    borderBlockStart: `1px solid var(${borderColorVar})`,
  },
})

export const variantSetRows = css({
  'display': 'contents',
  '&[hidden]': {
    display: 'none',
  },
})
