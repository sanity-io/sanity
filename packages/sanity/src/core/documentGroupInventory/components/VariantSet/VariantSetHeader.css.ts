import {css} from '#styled-system/css'

import {SELECTION} from './selectionTokens'
import {MARK_COLUMN_WIDTH} from './VariantSet.css'

/** `mixToContrast(color.fg, color.muted.bg, 3)` */
export const headerCheckboxRestBorderVar = '--variant-set-header-checkbox-rest-border'

export const variantSetHeader = css({
  // `VariantSetHeader` extends `VariantSetEntry`, so overriding rules carry extra `&` to beat
  // `VariantSetEntry`'s atomic rules regardless of sheet order.
  '&&': {
    position: 'sticky',
    insetBlockStart: 0,
    zIndex: 2,
    backgroundColor: 'var(--card-muted-bg-color)',
  },
  // The whole header is the group's collapse toggle: an invisible button over it, under the
  // checkbox and any header actions. It reads as pressable on hover.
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
  // A header action is centred on the header itself, not on the name's trimmed text box, which
  // sat the button about 3px low. It ends 8px before the set's mark, and the name keeps clear of
  // it.
  '& .header-actions': {
    position: 'absolute',
    zIndex: 1,
    insetBlockStart: '50%',
    insetInlineEnd: `calc(var(--inventory-row-padding) + ${MARK_COLUMN_WIDTH}px + 8px)`,
    transform: 'translateY(-50%)',
    display: 'flex',
    alignItems: 'center',
  },
  '& .variant-set-text:has(.header-actions)': {
    paddingInlineEnd: '112px',
  },
  // Focus shows as the header's focus ring, not as a row's focus tint (beats Entry's (0,2,0) rule).
  '&&:focus-within': {
    backgroundColor: 'var(--card-muted-bg-color)',
  },
  '&&&[data-open-inside]': {
    backgroundColor: SELECTION.checkedBackground,
  },
  '&&&&:hover': {
    backgroundColor: SELECTION.headerHoverBackground,
  },
  // A set that exists only for the ghost row of a draft not created yet (a Draft set before the
  // first edit) is not there yet either: the ghost row's pale blue and dashed outline, and no
  // hover, since there is nothing in it to collapse onto or select.
  '&&&&&[data-pending]': {
    backgroundColor: SELECTION.checkedBackground,
    outline: `1px dashed ${SELECTION.openBackground}`,
    outlineOffset: '-2px',
  },
  // A checked header stays a band of its own, one step stronger on the blue ladder than its
  // checked rows, so it still reads as the group's header when the whole group is checked.
  // Beats Entry's `&:has(.atom :checked)` (0,3,0) and hover (0,5,0) with (0,6,0).
  '&&&&:has(.atom :checked)': {
    backgroundColor: SELECTION.checkedHeaderBackground,
  },
  // The resting checkbox border reaches 3:1 against the header's own, muted, background.
  '&& .selection-checkbox': {
    '--selection-checkbox-border': `var(${headerCheckboxRestBorderVar})`,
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
