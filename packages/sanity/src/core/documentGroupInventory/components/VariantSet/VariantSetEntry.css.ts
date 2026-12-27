import {css} from '#styled-system/css'

import {SELECTION} from './selectionTokens'
import {MARK_COLUMN_WIDTH, PRESENCE_COLUMN_WIDTH} from './VariantSet.css'

/** `${space[1]}px` */
export const space1Var = '--variant-set-entry-space-1'
/** `${space[2]}px` */
export const space2Var = '--variant-set-entry-space-2'
/** `${space[3]}px` */
export const space3Var = '--variant-set-entry-space-3'
/** `color.border` */
export const borderColorVar = '--variant-set-entry-border-color'
/** `color.focusRing` */
export const focusRingColorVar = '--variant-set-entry-focus-ring-color'
/** `color.fg` */
export const fgColorVar = '--variant-set-entry-fg-color'
/** `mixToContrast(color.fg, color.bg, 3)` */
export const checkboxRestBorderVar = '--variant-set-entry-checkbox-rest-border'

export const variantSetEntry = css({
  'display': 'grid',
  'position': 'relative',
  'gridColumn': 'row-start / row-end',
  'gridTemplateColumns': 'subgrid',
  // The inline padding is the set grid's edge tracks, so a subgrid's own would shrink them.
  'paddingBlock': `var(${space3Var})`,
  'alignItems': 'center',
  // One line of cells. The mark comes before the text in the tree but sits in the trailing
  // column, so auto-placement would push the text to a second line.
  '& > *': {
    gridRow: 1,
  },
  // Between rows, and between a group's header and its first row
  '* + &': {
    borderBlockStart: `1px solid var(${borderColorVar})`,
  },
  '&:first-child': {
    'header + * > &': {
      borderBlockStart: `1px solid var(${borderColorVar})`,
    },
  },
  // The text column keeps at least 140px with the presence and mark columns and its gap, the same
  // minimum as before the mark moved into the shared leading column.
  '--version-text-min': '140px',
  '--version-lines-min': `calc(var(--version-text-min) - ${PRESENCE_COLUMN_WIDTH}px - ${MARK_COLUMN_WIDTH}px - var(--inventory-column-gap))`,
  // The selection checkbox, at the far left of every row and every group header.
  '& .atom': {
    display: 'flex',
    position: 'relative',
    zIndex: 1,
    gridColumn: 'check',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Quiet at rest: an empty checkbox's border is the quietest colour that still reaches the 3:1
  // WCAG asks of a control's boundary, so the column reads as a rail. It goes to full contrast
  // while its row is hovered or holds focus. Hidden at rest, in a gutter that is always reserved,
  // so nothing moves when it shows.
  '& .selection-checkbox': {
    'display': 'flex',
    '--selection-checkbox-border': `var(${checkboxRestBorderVar})`,
    'visibility': 'hidden',
  },
  // A lock (a version that cannot be selected) always shows: it says why, not what you can do
  '& .selection-checkbox[data-blocked]': {
    visibility: 'visible',
    display: 'inline-flex',
    // The checkbox's own 17px box, so a locked header or row is exactly as tall as the others
    inlineSize: '17px',
    blockSize: '17px',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // On the open row's strong blue the lock takes the inverted text colour, like the row's marks
  '&[data-current] .selection-checkbox[data-blocked] svg': {
    '--icon-color': SELECTION.openSubtitle,
    'color': SELECTION.openSubtitle,
  },
  '&:hover .selection-checkbox, &:focus-within .selection-checkbox': {
    'visibility': 'visible',
    '--selection-checkbox-border': `var(${fgColorVar})`,
  },
  '@media (hover: none)': {
    '& .selection-checkbox': {
      visibility: 'visible',
    },
  },
  '& .selection-checkbox input:not(:checked, :indeterminate, :disabled, [data-read-only], :focus-visible) + span':
    {
      boxShadow: 'inset 0 0 0 1px var(--selection-checkbox-border)',
    },
  '& .selection-checkbox[data-blocked] input': {
    cursor: 'not-allowed',
  },
  // UI 5's checkbox: the strong blue fill with an inverted tick
  '& .selection-checkbox input:is(:checked, :indeterminate):not(:disabled, [readonly]) + span': {
    background: SELECTION.checkboxFill,
    color: SELECTION.checkboxTick,
  },
  '& .selection-checkbox input:is(:checked, :indeterminate):not(:disabled, [readonly], :focus-visible) + span':
    {
      boxShadow: `inset 0 0 0 1px ${SELECTION.checkboxFill}`,
    },
  // The checkbox's hit area reaches into the row's padding, but not over the mark.
  '& .selection-checkbox input::before': {
    display: 'block',
    position: 'absolute',
    content: '""',
    insetBlock: `calc(var(${space3Var}) * -1)`,
    insetInline: `calc(var(${space3Var}) * -1) calc(var(${space1Var}) * -1)`,
  },
  // The trailing mark column, holding the variant diamond. A Default row has no mark: the column
  // stays empty. The diamond is centred on the whole row.
  '& .variant-mark': {
    display: 'flex',
    gridColumn: 'mark',
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  // The presence column, just before the mark column: the avatars of the people who have this
  // version open.
  '& .version-presence': {
    display: 'flex',
    gridColumn: 'presence',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minInlineSize: 0,
  },
  // The text column. It must be allowed to shrink below its content, or a long name would widen
  // the row instead of ending in an ellipsis.
  '& .row-content': {
    gridColumn: 'text',
    minInlineSize: 0,
  },
  '& .version-body': {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: `var(${space2Var}) var(${space3Var})`,
    minInlineSize: 0,
  },
  '& .version-lines': {
    display: 'grid',
    flex: '1 1 var(--version-lines-min)',
    rowGap: `var(${space2Var})`,
    minInlineSize: 'var(--version-lines-min)',
  },
  "& .version-title, & .version-title [data-ui='Text'], & .version-secondary, & .version-secondary [data-ui='Text']":
    {
      minInlineSize: 0,
      overflowX: 'clip',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  '& .version-badges': {
    display: 'flex',
    flex: '0 0 auto',
    flexWrap: 'nowrap',
    gap: `var(${space1Var})`,
    alignItems: 'center',
  },
  '& .version-actions': {
    display: 'flex',
    position: 'relative',
    zIndex: 1,
    flex: '0 0 auto',
    alignItems: 'center',
  },
  '& .primary-action': {
    appearance: 'none',
    position: 'absolute',
    margin: 0,
    padding: 0,
    border: 0,
    background: 'none',
    inset: 0,
    opacity: 0,
  },
  '&:hover, &:focus-within': {
    backgroundColor: SELECTION.hoverBackground,
  },
  // The row's tab stop is its invisible primary action, so its focus ring is drawn on the row.
  '&:has(.primary-action:focus-visible, .group-toggle:focus-visible)': {
    outline: `2px solid var(${focusRingColorVar})`,
    outlineOffset: '-2px',
  },
  // A checked row: UI 5's low-emphasis selection, pale blue, under the row's own text colours.
  '&:has(.atom :checked)': {
    backgroundColor: SELECTION.checkedBackground,
  },
  // The row of the version open in the form: UI 5's high-emphasis selection, strong blue with
  // inverted text. It wins over the hover and checked backgrounds.
  '&&&[data-current]': {
    backgroundColor: SELECTION.openBackground,
  },
  // The ghost row of a draft not created yet: open, but not there yet.
  '&&&[data-current][data-pending]': {
    backgroundColor: SELECTION.checkedBackground,
    outline: `1px dashed ${SELECTION.openBackground}`,
    outlineOffset: '-2px',
  },
  // Inside a ghost-only set, the set's one outline stands for the header and the row
  '&&&&[data-pending]:not(:has(.primary-action:focus-visible))': {
    '[data-ghost-set] &': {
      outline: 'none',
    },
  },
  '&&&[data-pending]:has(.primary-action:focus-visible)': {
    outline: `2px solid var(${focusRingColorVar})`,
  },
  // A ghost row keeps the row's own text colours on its pale background
  "&[data-current]:not([data-pending]) [data-testid='version-title']": {
    color: SELECTION.openTitle,
  },
  "&[data-current]:not([data-pending]) [data-testid='version-secondary-line']": {
    color: SELECTION.openSubtitle,
  },
  // An empty box's border takes the inverted text colour, so it shows on the blue
  '&[data-current] .selection-checkbox': {
    '--selection-checkbox-border': SELECTION.openTitle,
  },
  // A checked box inverts on the blue: the light fill with a blue tick, as on UI 5's own
  '&[data-current] .selection-checkbox input:is(:checked, :indeterminate):not(:disabled, [readonly]) + span':
    {
      background: SELECTION.checkboxTick,
      color: SELECTION.checkboxFill,
    },
  '&[data-current] .selection-checkbox input:is(:checked, :indeterminate):not(:disabled, [readonly], :focus-visible) + span':
    {
      boxShadow: `inset 0 0 0 1px ${SELECTION.checkboxTick}`,
    },
})
