import {css} from '#styled-system/css'

import {SELECTION} from './selectionTokens'
import {MARK_COLUMN_WIDTH} from './VariantSet.css'

/**
 * A set's header row, on top of `variantSetEntry` (the element carries both classes). Its checkbox
 * sits in the same column as the rows' checkboxes, and its icon in the trailing column with the
 * rows' marks. The header is also the group's collapse toggle.
 *
 * The header's backgrounds repeat the class to climb a ladder that decides the winner by
 * specificity, since the atomic classes of two `css()` calls have no defined order: focus within
 * (3), open inside (4), hover (5), checked (7), pending (8). Each step beats the row rules it
 * replaces in `variantSetEntry`.
 */
export const variantSetHeader = css({
  'backgroundColor': 'var(--card-muted-bg-color)',

  // Doubled, to beat the row's `position: relative`
  '&&': {
    'position': 'sticky',
    'insetBlockStart': 0,
    'zIndex': 2,
    // The resting checkbox border reaches 3:1 against the header's own, muted, background.
    '--selection-rest-bg': 'var(--card-muted-bg-color)',
    '--selection-rest-mix': '55%',
  },

  /*
   * The whole header is the group's collapse toggle: an invisible button over it, under the
   * checkbox and any header actions. It reads as pressable on hover. A collapsed group that holds
   * the open version keeps a pale blue band (UI 5's low-emphasis selection), so the open version
   * can still be found.
   */
  '& .group-toggle': {
    appearance: 'none',
    position: 'absolute',
    margin: 0,
    padding: 0,
    border: 0,
    background: 'none',
    inset: 0,
    opacity: 0,
    cursor: 'pointer',
  },

  /*
   * A header action is centred on the header itself, not on the name's trimmed text box, which
   * sat the button about 3px low. It ends 8px before the set's mark, and the name keeps clear of
   * it.
   */
  '& .header-actions': {
    position: 'absolute',
    zIndex: 1,
    insetBlockStart: '50%',
    insetInlineEnd: `calc(var(--inventory-row-padding) + ${MARK_COLUMN_WIDTH}px + 8px)`,
    transform: 'translateY(-50%)',
    // A flex box, so a button wrapped for its tooltip sits on no text line: in a block box the
    // wrapper's line added room above the button and pushed it 2px below the centre.
    display: 'flex',
    alignItems: 'center',
  },

  '& .variant-set-text:has(.header-actions)': {
    paddingInlineEnd: '112px',
  },

  // Focus shows as the header's focus ring, not as a row's focus tint
  '&&:focus-within': {
    backgroundColor: 'var(--card-muted-bg-color)',
  },

  '&&&[data-open-inside]': {
    backgroundColor: SELECTION.checkedBackground,
  },

  '&&&&:hover': {
    backgroundColor: SELECTION.headerHoverBackground,
  },

  /*
   * A checked header stays a band of its own, one step stronger on the blue ladder than its
   * checked rows, so it still reads as the group's header when the whole group is checked.
   */
  '&&&&&:has(.atom :checked)': {
    backgroundColor: SELECTION.checkedHeaderBackground,
  },

  /*
   * A set that exists only for the ghost row of a draft not created yet (a Draft set before the
   * first edit) is not there yet either: the ghost row's pale blue and dashed outline, and no
   * hover, since there is nothing in it to collapse onto or select.
   */
  '&&&&&&&&[data-pending]': {
    backgroundColor: SELECTION.checkedBackground,
  },

  '&&&[data-pending]': {
    outline: `1px dashed ${SELECTION.openBackground}`,
    outlineOffset: '-2px',
  },

  '& .variant-set-icon': {
    display: 'flex',
    gridColumn: 'mark',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // A header has no avatars, so its text also takes the presence column
  '& .variant-set-text': {
    gridColumn: 'text-start / presence-end',
    minInlineSize: 0,
  },
})
