import {css} from '#styled-system/css'

import {SELECTION} from './selectionTokens'
import {MARK_COLUMN_WIDTH, PRESENCE_COLUMN_WIDTH} from './VariantSet.css'

/**
 * A row of a set (and, through `variantSetHeader`, its header). Selection follows the UI 5 blue
 * ladder (see `selectionTokens`): pale blue for a checked row, strong blue with inverted text for
 * the row of the version open in the form.
 *
 * The checkbox rules target `@sanity/ui` 5's checkbox, a `span[data-ui='Checkbox']` that holds the
 * check icon and the input, and paint it through its own `--sui-background-color` and
 * `--sui-border-color` variables.
 */
export const variantSetEntry = css({
  // The resting border of a selection checkbox reaches 3:1 against the row it sits on
  '--selection-rest-bg': 'var(--card-bg-color)',
  '--selection-rest-mix': '50%',
  '--version-text-min': '140px',
  '--version-lines-min': `calc(var(--version-text-min) - ${PRESENCE_COLUMN_WIDTH}px - ${MARK_COLUMN_WIDTH}px - var(--inventory-column-gap))`,

  'display': 'grid',
  'position': 'relative',
  'gridColumn': 'row-start / row-end',
  'gridTemplateColumns': 'subgrid',
  // The inline padding is the set grid's edge tracks, so a subgrid's own would shrink them.
  'paddingBlock': 'var(--sui-space-3)',
  'alignItems': 'center',

  /*
   * One line of cells. The mark comes before the text in the tree but sits in the trailing
   * column, so auto-placement would push the text to a second line.
   */
  '& > *': {
    gridRow: 1,
  },

  // Between rows, and between a group's header and its first row
  '* + &': {
    borderBlockStart: '1px solid var(--card-border-color)',
  },

  // The first row has no row before it, so the header stands in for it
  'header + * > &': {
    borderBlockStart: '1px solid var(--card-border-color)',
  },

  // The selection checkbox, at the far left of every row and every group header.
  '& .atom': {
    display: 'flex',
    position: 'relative',
    zIndex: 1,
    gridColumn: 'check',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /*
   * Quiet at rest: an empty checkbox's border is the quietest colour that still reaches the 3:1
   * WCAG asks of a control's boundary, so the column reads as a rail. It goes to full contrast
   * while its row is hovered or holds focus. A checked or partly checked box takes the strong
   * selected blue, a blocked one keeps its read-only style, and a focused one UI 5's focus ring.
   *
   * Hidden at rest, in a gutter that is always reserved, so nothing moves when it shows. It shows
   * on the row's hover and on keyboard focus inside the row, always on a device without hover,
   * and everywhere once anything is checked (select mode, in Body). Visibility keeps its
   * box: a hidden checkbox is out of the accessibility tree and the tab order until it shows.
   */
  '& .selection-checkbox': {
    'display': 'flex',
    'visibility': 'hidden',
    '--selection-checkbox-border':
      'color-mix(in srgb, var(--card-fg-color) var(--selection-rest-mix), var(--selection-rest-bg))',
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
    '--selection-checkbox-border': 'var(--card-fg-color)',
  },

  '@media (hover: none)': {
    '& .selection-checkbox': {
      visibility: 'visible',
    },
  },

  '& .selection-checkbox [data-ui="Checkbox"]:has(input:not(:checked, :indeterminate, :disabled, [readonly]))':
    {
      '--sui-border-color': 'var(--selection-checkbox-border)',
    },

  '& .selection-checkbox[data-blocked] input': {
    cursor: 'not-allowed',
  },

  // A locked selection (a deletion in flight) reads like a disabled checkbox
  '& .selection-checkbox [data-ui="Checkbox"]:has(input[readonly])': {
    '--sui-background-color': 'var(--sui-inert-background)',
    '--sui-border-color': 'var(--sui-separator-low)',
    'cursor': 'not-allowed',
  },
  '& .selection-checkbox [data-ui="Checkbox"]:has(input[readonly]:is(:checked, :indeterminate))': {
    color: 'var(--sui-inert-foreground)',
  },
  '& .selection-checkbox input[readonly]': {
    cursor: 'not-allowed',
  },

  // UI 5's checkbox: the strong blue fill with an inverted tick
  '& .selection-checkbox [data-ui="Checkbox"]:has(input:is(:checked, :indeterminate):not(:disabled, [readonly]))':
    {
      '--sui-background-color': SELECTION.checkboxFill,
      '--sui-border-color': SELECTION.checkboxFill,
      'color': SELECTION.checkboxTick,
    },

  // The checkbox's hit area reaches into the row's padding, but not over the mark.
  '& .selection-checkbox input::before': {
    display: 'block',
    position: 'absolute',
    content: '""',
    insetBlock: 'calc(var(--sui-space-3) * -1)',
    insetInline: 'calc(var(--sui-space-3) * -1) calc(var(--sui-space-1) * -1)',
  },

  /*
   * The trailing mark column, holding the variant diamond. A Default row has no mark: the column
   * stays empty. The diamond is centred on the whole row.
   */
  '& .variant-mark': {
    display: 'flex',
    gridColumn: 'mark',
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
  },

  /*
   * The presence column, just before the mark column: the avatars of the people who have this
   * version open. The stack sits at the column's end, next to the mark, so a lone avatar has the
   * same centre line on every row, with or without a diamond. A row nobody has open keeps the
   * cell empty.
   */
  '& .version-presence': {
    display: 'flex',
    gridColumn: 'presence',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minInlineSize: 0,
  },

  /*
   * The text column. It must be allowed to shrink below its content, or a long name would widen
   * the row instead of ending in an ellipsis.
   */
  '& .row-content': {
    gridColumn: 'text',
    minInlineSize: 0,
  },

  /*
   * The text and the badge group wrap as two items. The text column keeps at least 140px with the
   * mark column; when that and the group do not fit on one line, the group moves whole to the next
   * line, where it starts at the body's left edge, which is the text's left edge. The wrap point
   * follows the inventory panel's own width and the badges' real width, not the viewport.
   */
  '& .version-body': {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'var(--sui-space-2) var(--sui-space-3)',
    minInlineSize: 0,
  },

  '& .version-lines': {
    display: 'grid',
    flex: '1 1 var(--version-lines-min)',
    rowGap: 'var(--sui-space-2)',
    minInlineSize: 'var(--version-lines-min)',
  },

  /*
   * One line each, ending in an ellipsis. A name is never broken inside a word. The clip is on
   * the block wrapper, since a ui5 Text can be an inline span, and on the Text too, since an
   * ellipsis shows only on the box whose own text overflows (a set name's Text is a block). The
   * clip is only on the inline axis, so the trimmed text keeps its descenders.
   */
  '& .version-title, & .version-title [data-ui="Text"], & .version-secondary, & .version-secondary [data-ui="Text"]':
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
    gap: 'var(--sui-space-1)',
    alignItems: 'center',
  },

  /*
   * A row's own buttons, as Pause on a scheduled row of the single list. Above the row's
   * invisible primary action, so a click reaches the button and not the version.
   */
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
    outline: '2px solid var(--card-focus-ring-color)',
    outlineOffset: '-2px',
  },

  /*
   * A checked row: UI 5's low-emphasis selection, pale blue, under the row's own text colours.
   * A group header takes a step stronger, in `variantSetHeader`.
   */
  '&:has(.atom :checked)': {
    backgroundColor: SELECTION.checkedBackground,
  },

  /*
   * The row of the version open in the form: UI 5's high-emphasis selection, strong blue with
   * inverted text. It wins over the hover and checked backgrounds. Its marks take their tones'
   * emphasized foreground (the selected StatusMark).
   */
  '&&&[data-current]': {
    backgroundColor: SELECTION.openBackground,
  },

  /*
   * The ghost row of a draft not created yet: open, but not there yet. The pale checked blue
   * with a dashed outline in the open row's blue, under the row's own text colours, so it reads
   * as the open row without claiming a version exists.
   */
  '&&&[data-current][data-pending]': {
    backgroundColor: SELECTION.checkedBackground,
    outline: `1px dashed ${SELECTION.openBackground}`,
    outlineOffset: '-2px',
  },

  '&&&[data-pending]:has(.primary-action:focus-visible)': {
    outline: '2px solid var(--card-focus-ring-color)',
  },

  // A ghost row keeps the row's own text colours on its pale background
  '&[data-current]:not([data-pending]) [data-testid="version-title"]': {
    color: SELECTION.openTitle,
  },

  '&[data-current]:not([data-pending]) [data-testid="version-secondary-line"]': {
    color: SELECTION.openSubtitle,
  },

  // An empty box's border takes the inverted text colour, so it shows on the blue
  '&&[data-current] .selection-checkbox': {
    '--selection-checkbox-border': SELECTION.openTitle,
  },

  // A checked box inverts on the blue: the light fill with a blue tick, as on UI 5's own
  '&[data-current] .selection-checkbox [data-ui="Checkbox"]:has(input:is(:checked, :indeterminate):not(:disabled, [readonly]))':
    {
      '--sui-background-color': SELECTION.checkboxTick,
      '--sui-border-color': SELECTION.checkboxTick,
      'color': SELECTION.checkboxFill,
    },
})
