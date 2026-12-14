import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {actionMarker, checkMarker, ghostMarker} from './markers.stylex'
import {SELECTION} from './selectionTokens.stylex'

const BORDER = semantic['--sanity-color-surface-default-border']
const FOCUS_RING = semantic['--sanity-color-focus-ring']

/**
 * The styles of a set's header and rows, and of the cells in them. A row's cells are placed on the
 * set's subgrid by name (`check`, `text`, `presence`, `mark`). The rows read the colour of the
 * hover, checked, open and pending states from one ladder, see `selectionTokens.stylex`. A checked
 * row keeps its tint while it is hovered, and the open row's background replaces both.
 */
export const rowStyles = stylex.create({
  row: {
    'display': 'grid',
    'position': 'relative',
    'gridColumn': 'row-start / row-end',
    'gridTemplateColumns': 'subgrid',
    // The inline padding is the set grid's edge tracks, so a subgrid's own would shrink them
    'paddingBlock': primitives['--sanity-space-3'],
    'alignItems': 'center',
    // Between rows. The first row's line is its header's bottom border.
    'borderBlockStartWidth': {'default': null, ':not(:first-child)': 1},
    'borderBlockStartStyle': {'default': null, ':not(:first-child)': 'solid'},
    'borderBlockStartColor': {'default': null, ':not(:first-child)': BORDER},
    // The text column keeps at least 140px with the presence and mark columns and its gap
    '--version-text-min': '140px',
    '--version-lines-min':
      'calc(var(--version-text-min) - var(--inventory-presence-width) - var(--inventory-mark-width) - var(--inventory-column-gap))',
    'backgroundColor': {
      'default': null,
      ':hover:not(:has(:checked))': SELECTION.hoverBackground,
      ':focus-within:not(:has(:checked))': SELECTION.hoverBackground,
      [stylex.when.descendant(':checked', checkMarker)]: SELECTION.checkedBackground,
    },
    // The row's tab stop is its invisible primary action, so its focus ring is drawn on the row
    'outlineColor': {
      default: null,
      [stylex.when.descendant(':focus-visible', actionMarker)]: FOCUS_RING,
    },
    'outlineStyle': {
      default: null,
      [stylex.when.descendant(':focus-visible', actionMarker)]: 'solid',
    },
    'outlineWidth': {default: null, [stylex.when.descendant(':focus-visible', actionMarker)]: 2},
    'outlineOffset': -2,
  },
  // The row of the version open in the form: strong blue, which wins over hover and checked
  current: {
    backgroundColor: SELECTION.openBackground,
  },
  // The ghost row of a draft not created yet: the pale checked blue, with a dashed outline. The
  // focus ring is an inset shadow, so a ghost set can drop the outline without losing it.
  pending: {
    backgroundColor: SELECTION.checkedBackground,
    outlineColor: SELECTION.openBackground,
    outlineStyle: {
      default: 'dashed',
      // Inside a ghost-only set, the set's one outline stands for the header and the row
      [stylex.when.ancestor(':is([data-ghost-set])', ghostMarker)]: 'none',
    },
    outlineWidth: 1,
    boxShadow: {
      default: null,
      [stylex.when.descendant(':focus-visible', actionMarker)]: `inset 0 0 0 2px ${FOCUS_RING}`,
    },
  },
  header: {
    position: 'sticky',
    insetBlockStart: 0,
    zIndex: 2,
    backgroundColor: {
      'default': 'var(--card-muted-bg-color)',
      ':hover:not(:has(:checked))': SELECTION.headerHoverBackground,
      [stylex.when.descendant(':checked', checkMarker)]: SELECTION.checkedHeaderBackground,
    },
    // The header's bottom edge is the first row's top line, unless the group is collapsed
    borderBlockEndWidth: {'default': 1, ':is([data-collapsed])': null},
    borderBlockEndStyle: {'default': 'solid', ':is([data-collapsed])': null},
    borderBlockEndColor: {'default': BORDER, ':is([data-collapsed])': null},
  },
  // A collapsed group that holds the open version keeps a pale blue band
  headerOpenInside: {
    backgroundColor: {
      'default': SELECTION.checkedBackground,
      ':hover:not(:has(:checked))': SELECTION.headerHoverBackground,
      [stylex.when.descendant(':checked', checkMarker)]: SELECTION.checkedHeaderBackground,
    },
  },
  headerPending: {
    backgroundColor: SELECTION.checkedBackground,
  },

  // The selection checkbox's cell, at the far left of every row and header
  atom: {
    display: 'flex',
    position: 'relative',
    zIndex: 1,
    gridColumn: 'check',
    gridRow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The trailing mark column, holding the variant diamond or a set's status mark
  mark: {
    display: 'flex',
    gridColumn: 'mark',
    gridRow: 1,
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  setIcon: {
    display: 'flex',
    gridColumn: 'mark',
    gridRow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The avatars of the people who have this version open, at the column's end next to the mark
  presence: {
    display: 'flex',
    gridColumn: 'presence',
    gridRow: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    minInlineSize: 0,
  },
  // The text column, which shrinks below its content, so a long name ends in an ellipsis
  content: {
    gridColumn: 'text',
    gridRow: 1,
    minInlineSize: 0,
  },
  // A header has no avatars, so its text also takes the presence column
  setText: {
    gridColumn: 'text-start / presence-end',
    gridRow: 1,
    minInlineSize: 0,
  },
  setTextWithActions: {
    paddingInlineEnd: 112,
  },
  // The text and the badge group wrap as two items
  body: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: `${primitives['--sanity-space-2']} ${primitives['--sanity-space-3']}`,
    minInlineSize: 0,
  },
  lines: {
    display: 'grid',
    flex: '1 1 var(--version-lines-min)',
    rowGap: primitives['--sanity-space-2'],
    minInlineSize: 'var(--version-lines-min)',
  },
  // One line each, ending in an ellipsis. The clip is only on the inline axis, so the trimmed text
  // keeps its descenders.
  clip: {
    minInlineSize: 0,
    overflowX: 'clip',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  badges: {
    display: 'flex',
    flex: '0 0 auto',
    flexWrap: 'nowrap',
    gap: primitives['--sanity-space-1'],
    alignItems: 'center',
  },
  // A row's own buttons, above the row's invisible primary action
  actions: {
    display: 'flex',
    position: 'relative',
    zIndex: 1,
    flex: '0 0 auto',
    alignItems: 'center',
  },
  // The invisible button over a row (its primary action) or a header (its toggle)
  action: {
    appearance: 'none',
    position: 'absolute',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    inset: 0,
    opacity: 0,
  },
  toggle: {
    cursor: 'pointer',
  },
  // A header action is centred on the header itself, ending before the set's mark
  headerActions: {
    position: 'absolute',
    zIndex: 1,
    insetBlockStart: '50%',
    insetInlineEnd: `calc(var(--inventory-row-padding) + var(--inventory-mark-width) + 8px)`,
    transform: 'translateY(-50%)',
    display: 'flex',
    alignItems: 'center',
  },
  openTitle: {color: SELECTION.openTitle},
  openSubtitle: {color: SELECTION.openSubtitle},
})
