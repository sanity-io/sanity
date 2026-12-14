import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {selection} from './selection.stylex'
import {bodyMarker, entryMarker, setMarker} from './VariantSet.stylex'

/** Whether a checkbox of the entry is checked. A partly checked one is not: it leaves the band alone. */
const HAS_CHECKED = ':has(.atom [role="checkbox"][aria-checked="true"])'

/** The entry's tab stop, the row's invisible primary action or a header's group toggle, has focus. */
const HAS_FOCUS_VISIBLE_ACTION = ':has(.primary-action:focus-visible, .group-toggle:focus-visible)'

/**
 * The cells of a set's header and rows, which are subgrids of the set's grid (see `VariantSet`).
 * Every cell is on the one line of cells: the mark comes before the text in the tree but sits in
 * the trailing column, so auto-placement would push the text to a second line.
 *
 * The selection follows the blue ladder of `selection.stylex.ts`: pale blue for a checked row,
 * strong blue with inverted text for the row of the version open in the form. Class names such as
 * `atom` and `primary-action` stay on the elements as hooks for tests and selectors, they carry no
 * style.
 */
export const entryStyles = stylex.create({
  root: {
    'display': 'grid',
    'position': 'relative',
    'gridColumn': 'row-start / row-end',
    'gridTemplateColumns': 'subgrid',
    // The inline padding is the set grid's edge tracks, so a subgrid's own would shrink them.
    'paddingBlock': primitives['--sanity-space-3'],
    'alignItems': 'center',
    'borderBlockStartWidth': 1,
    'borderBlockStartStyle': 'solid',
    'borderBlockStartColor': 'var(--card-border-color)',
    // The text column keeps at least 140px with the presence and mark columns and its gap, the
    // same minimum as before the mark moved into the shared leading column.
    '--version-text-min': '140px',
    '--version-lines-min':
      'calc(var(--version-text-min) - 40px - 21px - var(--inventory-column-gap))',
    // Quiet at rest: an empty checkbox's border is a mix of the text and the background that still
    // reaches the 3:1 WCAG asks of a control's boundary, so the column reads as a rail. The mix
    // differs per scheme: the same share of text in dark is far above 3:1. It goes to full
    // contrast while its row is hovered or holds focus.
    '--selection-checkbox-border': {
      'default': `light-dark(
        color-mix(in srgb, var(--card-fg-color) 52%, var(--card-bg-color)),
        color-mix(in srgb, var(--card-fg-color) 39%, var(--card-bg-color))
      )`,
      ':hover': 'var(--card-fg-color)',
      ':focus-within': 'var(--card-fg-color)',
    },
    'backgroundColor': {
      'default': null,
      ':hover': {default: selection.hoverBackground, [HAS_CHECKED]: selection.checkedBackground},
      ':focus-within': {
        default: selection.hoverBackground,
        [HAS_CHECKED]: selection.checkedBackground,
      },
      [HAS_CHECKED]: selection.checkedBackground,
    },
    // The row's tab stop is its invisible primary action, so its focus ring is drawn on the row.
    'outline': {
      default: null,
      [HAS_FOCUS_VISIBLE_ACTION]: '2px solid var(--card-focus-ring-color)',
    },
    'outlineOffset': {default: null, [HAS_FOCUS_VISIBLE_ACTION]: -2},
  },

  // The row of the version open in the form: the strong blue with inverted text. It wins over the
  // hover and checked backgrounds. An empty box's border takes the inverted text colour, so it
  // shows on the blue.
  current: {
    '--selection-checkbox-border': selection.openTitle,
    'backgroundColor': selection.openBackground,
  },

  // The ghost row of a draft not created yet: open, but not there yet. The pale checked blue with
  // a dashed outline in the open row's blue, under the row's own text colours, so it reads as the
  // open row without claiming a version exists. Inside a ghost-only set, the set's one outline
  // stands for the header and the row.
  pending: {
    backgroundColor: selection.checkedBackground,
    outline: {
      default: `1px dashed ${selection.openBackground}`,
      [HAS_FOCUS_VISIBLE_ACTION]: '2px solid var(--card-focus-ring-color)',
      [stylex.when.ancestor(':is([data-ghost-set])', setMarker)]: {
        'default': 'none',
        ':has(.primary-action:focus-visible)': '2px solid var(--card-focus-ring-color)',
      },
    },
    outlineOffset: -2,
  },

  // The checkbox cell, at the far left of every row and every group header.
  atom: {
    display: 'flex',
    position: 'relative',
    zIndex: 1,
    gridColumn: 'check',
    gridRow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hidden at rest, in a gutter that is always reserved, so nothing moves when it shows. It shows
  // on the row's hover and on keyboard focus inside the row, always on a device without hover,
  // and everywhere once anything is checked (select mode, in Body). Visibility keeps its box: a
  // hidden checkbox is out of the accessibility tree and the tab order until it shows. The focus
  // is tracked by the entry (`data-focus-within`) rather than read with `:focus-within`: WebKit
  // does not move focus to an element whose visibility comes from `:focus-within` while a toast
  // region is in the page, so Tab would skip the checkbox it has just shown.
  selectionCheckbox: {
    display: 'flex',
    visibility: {
      'default': 'hidden',
      [stylex.when.ancestor(':hover', entryMarker)]: 'visible',
      [stylex.when.ancestor(':is([data-focus-within])', entryMarker)]: 'visible',
      [stylex.when.ancestor(
        ':has(.selection-checkbox [role="checkbox"][aria-checked="true"], .selection-checkbox [role="checkbox"][aria-checked="mixed"])',
        bodyMarker,
      )]: 'visible',
      '@media (hover: none)': 'visible',
    },
  },

  // A lock (a version that cannot be selected) always shows: it says why, not what you can do.
  // The checkbox's own 17px box, so a locked header or row is exactly as tall as the others.
  selectionLock: {
    display: 'inline-flex',
    visibility: 'visible',
    width: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // On the open row's strong blue the lock takes the inverted text colour, like the row's marks
  lockIcon: {
    color: {
      default: 'var(--card-muted-fg-color)',
      [stylex.when.ancestor(':is([data-current])', entryMarker)]: selection.openSubtitle,
    },
  },

  // The checkbox: a quiet border at rest, from the row's `--selection-checkbox-border`. The
  // checkbox's hit area reaches into the row's padding, but not over the mark.
  checkbox: {
    'position': 'relative',
    'borderColor': 'var(--selection-checkbox-border)',
    '::before': {
      content: '""',
      display: 'block',
      position: 'absolute',
      insetBlock: `calc(-1 * ${primitives['--sanity-space-3']})`,
      insetInlineStart: `calc(-1 * ${primitives['--sanity-space-3']})`,
      insetInlineEnd: `calc(-1 * ${primitives['--sanity-space-1']})`,
    },
  },

  // Checked or partly checked: the strong blue fill with an inverted tick, inverted again on the
  // open row's strong blue.
  checkboxChecked: {
    backgroundColor: {
      default: selection.checkboxFill,
      [stylex.when.ancestor(':is([data-current])', entryMarker)]: selection.checkboxTick,
    },
    borderColor: {
      default: selection.checkboxFill,
      [stylex.when.ancestor(':is([data-current])', entryMarker)]: selection.checkboxTick,
    },
    color: {
      default: selection.checkboxTick,
      [stylex.when.ancestor(':is([data-current])', entryMarker)]: selection.checkboxFill,
    },
  },

  // The trailing mark column, holding the variant diamond. A Default row has no mark: the column
  // stays empty. The diamond is centred on the whole row.
  variantMark: {
    display: 'flex',
    gridColumn: 'mark',
    gridRow: 1,
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
  },

  // The presence column, just before the mark column: the avatars of the people who have this
  // version open. The stack sits at the column's end, next to the mark, so a lone avatar has the
  // same centre line on every row, with or without a diamond. A row nobody has open keeps the cell
  // empty.
  versionPresence: {
    display: 'flex',
    gridColumn: 'presence',
    gridRow: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: 0,
  },

  // The text column. It must be allowed to shrink below its content, or a long name would widen
  // the row instead of ending in an ellipsis.
  rowContent: {
    gridColumn: 'text',
    gridRow: 1,
    minWidth: 0,
  },

  // The text and the badge group wrap as two items. The text column keeps at least 140px with the
  // mark column; when that and the group do not fit on one line, the group moves whole to the next
  // line, where it starts at the body's left edge, which is the text's left edge. The wrap point
  // follows the inventory panel's own width and the badges' real width, not the viewport.
  versionBody: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: primitives['--sanity-space-3'],
    rowGap: primitives['--sanity-space-2'],
    minWidth: 0,
  },

  versionLines: {
    display: 'grid',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'var(--version-lines-min)',
    rowGap: primitives['--sanity-space-2'],
    minWidth: 'var(--version-lines-min)',
  },

  // One line each, ending in an ellipsis. A name is never broken inside a word. The clip is on the
  // block wrapper and on the Text too, since an ellipsis shows only on the box whose own text
  // overflows. The clip is only on the inline axis, so the trimmed text keeps its descenders.
  clip: {
    minWidth: 0,
    overflowX: 'clip',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  // The row's title keeps the height v4's trimmed title text box had, so a row is as tall as before
  titleBox: {
    minWidth: 0,
    minHeight: 11.5,
  },

  // The title and second line of the open version's row, on its strong blue
  openTitle: {color: selection.openTitle},
  openSubtitle: {color: selection.openSubtitle},

  versionBadges: {
    display: 'flex',
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    flexWrap: 'nowrap',
    alignItems: 'center',
    gap: primitives['--sanity-space-1'],
  },

  // A row's own buttons, as Pause on a scheduled row of the single list. Above the row's invisible
  // primary action, so a click reaches the button and not the version.
  versionActions: {
    display: 'flex',
    position: 'relative',
    zIndex: 1,
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    alignItems: 'center',
  },

  // The invisible button over a row, or over a header (its group toggle).
  coverAction: {
    appearance: 'none',
    position: 'absolute',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    inset: 0,
    opacity: 0,
    gridRow: 1,
  },
  groupToggle: {cursor: 'pointer'},
})

/** The ghost row's pale blue is also the header's, in `headerStyles`. */
export const headerStyles = stylex.create({
  root: {
    'position': 'sticky',
    'insetBlockStart': 0,
    'zIndex': 2,
    // A header is the first thing of its set, so no rule above it
    'borderBlockStartStyle': 'none',
    // The resting checkbox border reaches 3:1 against the header's own, muted, background.
    '--selection-checkbox-border': {
      'default': `light-dark(
        color-mix(in srgb, var(--card-fg-color) 52%, var(--card-muted-bg-color)),
        color-mix(in srgb, var(--card-fg-color) 39%, var(--card-muted-bg-color))
      )`,
      ':hover': 'var(--card-fg-color)',
      ':focus-within': 'var(--card-fg-color)',
    },
    // Focus shows as the header's focus ring, not as a row's focus tint. A checked header stays a
    // band of its own, one step stronger on the blue ladder than its checked rows, so it still
    // reads as the group's header when the whole group is checked.
    'backgroundColor': {
      'default': 'var(--card-muted-bg-color)',
      ':hover': {
        default: selection.headerHoverBackground,
        [HAS_CHECKED]: selection.checkedHeaderBackground,
      },
      ':focus-within': {
        default: 'var(--card-muted-bg-color)',
        [HAS_CHECKED]: selection.checkedHeaderBackground,
      },
      [HAS_CHECKED]: selection.checkedHeaderBackground,
    },
  },

  // A collapsed group that holds the open version keeps a pale blue band (the low-emphasis
  // selection), so the open version can still be found.
  openInside: {
    backgroundColor: {
      'default': selection.checkedBackground,
      ':hover': {
        default: selection.headerHoverBackground,
        [HAS_CHECKED]: selection.checkedHeaderBackground,
      },
      ':focus-within': {
        default: selection.checkedBackground,
        [HAS_CHECKED]: selection.checkedHeaderBackground,
      },
      [HAS_CHECKED]: selection.checkedHeaderBackground,
    },
  },

  // A set that exists only for the ghost row of a draft not created yet (a Draft set before the
  // first edit) is not there yet either: the ghost row's pale blue, and no hover, since there is
  // nothing in it to collapse onto or select. The set's one dashed outline stands for the header
  // and the row.
  pending: {
    backgroundColor: selection.checkedBackground,
    // Replaces the entry's whole `outline`, so its keyboard focus ring is repeated here
    outline: {
      default: 'none',
      [HAS_FOCUS_VISIBLE_ACTION]: '2px solid var(--card-focus-ring-color)',
    },
    outlineOffset: {default: null, [HAS_FOCUS_VISIBLE_ACTION]: -2},
  },

  // A header action is centred on the header itself, not on the name's trimmed text box, which sat
  // the button about 3px low. It ends 8px before the set's mark, and the name keeps clear of it.
  headerActions: {
    position: 'absolute',
    zIndex: 1,
    insetBlockStart: '50%',
    insetInlineEnd: 'calc(var(--inventory-row-padding) + 21px + 8px)',
    transform: 'translateY(-50%)',
    // A flex box, so a button wrapped for its tooltip sits on no text line: in a block box the
    // wrapper's line added room above the button and pushed it 2px below the centre.
    display: 'flex',
    alignItems: 'center',
  },

  variantSetIcon: {
    display: 'flex',
    gridColumn: 'mark',
    gridRow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // A header has no avatars, so its text also takes the presence column
  variantSetText: {
    gridColumn: 'text-start / presence-end',
    gridRow: 1,
    minWidth: 0,
  },
  variantSetTextWithActions: {paddingInlineEnd: 112},
})
