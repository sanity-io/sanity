import {semantic, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ReactNode} from 'react'

import {StudioCard} from '../../../astryx'
import {ghostMarker} from './markers.stylex'
import {SELECTION} from './selectionTokens.stylex'

/**
 * The width of the selection checkbox, the size of a `@sanity/ui` checkbox.
 *
 * @internal
 */
const CHECKBOX_COLUMN_WIDTH = 17

/**
 * The status mark column at the row's right edge, for group marks (the Published disc, the Draft
 * ring, a release bolt or clock) and row marks (the variant diamond) alike, so they line up down the
 * panel. The 21px slot of the navbar menus' icon column.
 *
 * @internal
 */
const MARK_COLUMN_WIDTH = 21

/**
 * The presence column, just before the mark column, for the avatars of the people who have a
 * version open. It is as wide as the most it holds: two size 0 avatars, or the count of the rest
 * and one avatar. It is reserved on every row, so a row does not move when someone opens it.
 *
 * @internal
 */
export const PRESENCE_COLUMN_WIDTH = 40

// The padding and the gaps are tracks rather than the rows' own padding and a column gap: a
// subgrid's padding would eat into its edge tracks, and a column gap would also open between the
// padding and the checkbox. The container name is the one `Container` declares.
const styles = stylex.create({
  root: {
    '--inventory-row-padding': {
      'default': primitives['--sanity-space-3'],
      // Below this the row's own padding would leave the text column less than its 140px, so the
      // row gives up some of its padding before the text gives up any width
      '@container sanity-document-group-inventory (width < 240px)': primitives['--sanity-space-2'],
    },
    '--inventory-column-gap': primitives['--sanity-space-2'],
    '--inventory-mark-width': `${MARK_COLUMN_WIDTH}px`,
    '--inventory-presence-width': `${PRESENCE_COLUMN_WIDTH}px`,
    'display': 'grid',
    'gridTemplateColumns': `[row-start] var(--inventory-row-padding) [check-start] ${CHECKBOX_COLUMN_WIDTH}px [check-end] var(--inventory-column-gap) [text-start] minmax(0, 1fr) [text-end] var(--inventory-column-gap) [presence-start] var(--inventory-presence-width) [presence-end mark-start] var(--inventory-mark-width) [mark-end] var(--inventory-row-padding) [row-end]`,
    'borderBlockStartWidth': {'default': null, ':not(:first-child)': 1},
    'borderBlockStartStyle': {'default': null, ':not(:first-child)': 'solid'},
    'borderBlockStartColor': {
      'default': null,
      ':not(:first-child)': semantic['--sanity-color-surface-default-border'],
    },
  },
  unselectable: {
    gridTemplateColumns: `[row-start] var(--inventory-row-padding) [text-start] minmax(0, 1fr) [text-end] var(--inventory-column-gap) [presence-start] var(--inventory-presence-width) [presence-end mark-start] var(--inventory-mark-width) [mark-end] var(--inventory-row-padding) [row-end]`,
  },
  // A Draft set that exists only for the ghost row of a draft not created yet: one dashed outline
  // around its header and the ghost row together, drawn over them (the sticky header would paint
  // over an outline on the set itself)
  ghost: {
    'position': 'relative',
    '::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      zIndex: 3,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: SELECTION.openBackground,
      pointerEvents: 'none',
    },
  },
  rows: {
    display: 'contents',
  },
  rowsHidden: {
    display: 'none',
  },
})

/**
 * One grid for a set's header and its rows, which are subgrids of it: the row padding, the
 * checkbox gutter, a gap, the text, a gap, the presence column, the mark column, then the row
 * padding. The header's text also takes the presence column, since a header has no avatars. Every header and
 * row text starts right after the checkbox gutter, at the same x, and every mark sits in the same
 * trailing column. The checkbox gutter is always there, so rows never move when the checkboxes
 * show. A set whose versions can never be selected, as in the picker, has no gutter.
 */
export function VariantSet(
  props: {
    /** Whether the set's versions can be selected. Without the checkbox gutter otherwise. */
    selectable?: boolean
    /** Whether the set holds only the ghost row of a draft not created yet. */
    ghost?: boolean
  } & Omit<ComponentProps<typeof StudioCard>, 'as' | 'xstyle'>,
) {
  const {selectable = true, ghost, children, ...rest} = props

  return (
    <StudioCard
      {...rest}
      data-ghost-set={ghost ? '' : undefined}
      data-selectable={selectable}
      xstyle={[ghostMarker, styles.root, !selectable && styles.unselectable, ghost && styles.ghost]}
    >
      {children}
    </StudioCard>
  )
}

/**
 * A group's rows, as one element so the header's toggle can point at them (aria-controls)
 * and hide them. It takes no box of its own, so the rows stay subgrids of the set.
 *
 * @internal
 */
export function VariantSetRows(props: {id: string; hidden?: boolean; children: ReactNode}) {
  const {hidden, children, id} = props

  return (
    <div id={id} hidden={hidden} {...stylex.props(styles.rows, hidden && styles.rowsHidden)}>
      {children}
    </div>
  )
}
