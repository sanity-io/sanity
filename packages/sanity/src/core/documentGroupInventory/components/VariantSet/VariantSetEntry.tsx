import {getTheme_v2 as getThemeV2} from '@sanity/ui/theme'
import {css, styled} from 'styled-components'

import {mixToContrast} from '../../utils/contrast'
import {SELECTION} from './selectionTokens'
import {MARK_COLUMN_WIDTH, PRESENCE_COLUMN_WIDTH} from './VariantSet'

/** The contrast of a resting checkbox's border against the row: the 3:1 minimum for a control. */
const CHECKBOX_REST_CONTRAST = 3

/**
 * A row of a set (and, through VariantSetHeader, its header). Selection follows the UI 5 blue
 * ladder (see `selectionTokens`): pale blue for a checked row, strong blue with inverted text for
 * the row of the version open in the form.
 */
export const VariantSetEntry = styled.div(({theme}) => {
  const {color, space} = getThemeV2(theme)

  return css`
    display: grid;
    position: relative;
    grid-column: row-start / row-end;
    grid-template-columns: subgrid;
    /* The inline padding is the set grid's edge tracks, so a subgrid's own would shrink them. */
    padding-block: ${space[3]}px;
    align-items: center;

    /*
     * One line of cells. The mark comes before the text in the tree but sits in the trailing
     * column, so auto-placement would push the text to a second line.
     */
    & > * {
      grid-row: 1;
    }

    /* Between rows, and between a group's header and its first row */
    * + &,
    header + * > &:first-child {
      border-block-start: 1px solid ${color.border};
    }

    /*
     * The text column keeps at least 140px with the presence and mark columns and its gap, the same
     * minimum as before the mark moved into the shared leading column.
     */
    --version-text-min: 140px;
    --version-lines-min: calc(
      var(--version-text-min) - ${PRESENCE_COLUMN_WIDTH}px - ${MARK_COLUMN_WIDTH}px -
        var(--inventory-column-gap)
    );

    /* The selection checkbox, at the far left of every row and every group header. */
    .atom {
      display: flex;
      position: relative;
      z-index: 1;
      grid-column: check;
      align-items: center;
      justify-content: center;
    }

    /*
     * Quiet at rest: an empty checkbox's border is the quietest colour that still reaches the 3:1
     * WCAG asks of a control's boundary, so the column reads as a rail. It goes to full contrast
     * while its row is hovered or holds focus. A checked or partly checked box takes UI 5's
     * checkbox colours, a blocked one keeps its read-only style, and a focused one Sanity UI's
     * focus ring.
     */
    .selection-checkbox {
      display: flex;
      --selection-checkbox-border: ${mixToContrast(color.fg, color.bg, CHECKBOX_REST_CONTRAST)};
    }

    /*
     * Hidden at rest, in a gutter that is always reserved, so nothing moves when it shows. It shows
     * on the row's hover and on keyboard focus inside the row, always on a device without hover,
     * and everywhere once anything is checked (select mode, in Body). Visibility keeps its
     * box: a hidden checkbox is out of the accessibility tree and the tab order until it shows.
     */
    .selection-checkbox {
      visibility: hidden;
    }

    /* A lock (a version that cannot be selected) always shows: it says why, not what you can do */
    .selection-checkbox[data-blocked] {
      visibility: visible;
      display: inline-flex;
      /* The checkbox's own 17px box, so a locked header or row is exactly as tall as the others */
      inline-size: 17px;
      block-size: 17px;
      align-items: center;
      justify-content: center;
    }

    /* On the open row's strong blue the lock takes the inverted text colour, like the row's marks */
    &[data-current] .selection-checkbox[data-blocked] svg {
      --icon-color: ${SELECTION.openSubtitle};
      color: ${SELECTION.openSubtitle};
    }

    &:hover .selection-checkbox,
    &:focus-within .selection-checkbox {
      visibility: visible;
    }

    @media (hover: none) {
      .selection-checkbox {
        visibility: visible;
      }
    }

    &:hover .selection-checkbox,
    &:focus-within .selection-checkbox {
      --selection-checkbox-border: ${color.fg};
    }

    .selection-checkbox
      input:not(:checked, :indeterminate, :disabled, [data-read-only], :focus-visible)
      + span {
      box-shadow: inset 0 0 0 1px var(--selection-checkbox-border);
    }

    .selection-checkbox[data-blocked] input {
      cursor: not-allowed;
    }

    /* UI 5's checkbox: the strong blue fill with an inverted tick */
    .selection-checkbox input:is(:checked, :indeterminate):not(:disabled, [readonly]) + span {
      background: ${SELECTION.checkboxFill};
      color: ${SELECTION.checkboxTick};
    }

    .selection-checkbox
      input:is(:checked, :indeterminate):not(:disabled, [readonly], :focus-visible)
      + span {
      box-shadow: inset 0 0 0 1px ${SELECTION.checkboxFill};
    }

    /* The checkbox's hit area reaches into the row's padding, but not over the mark. */
    .selection-checkbox input::before {
      display: block;
      position: absolute;
      content: '';
      inset-block: -${space[3]}px;
      inset-inline: -${space[3]}px -${space[1]}px;
    }

    /*
     * The trailing mark column, holding the variant diamond. A Default row has no mark: the column
     * stays empty. The diamond is centred on the whole row.
     */
    .variant-mark {
      display: flex;
      grid-column: mark;
      align-items: center;
      align-self: stretch;
      justify-content: center;
    }

    /*
     * The presence column, just before the mark column: the avatars of the people who have this
     * version open. The stack sits at the column's end, next to the mark, so a lone avatar has the
     * same centre line on every row, with or without a diamond. A row nobody has open keeps the
     * cell empty.
     */
    .version-presence {
      display: flex;
      grid-column: presence;
      align-items: center;
      justify-content: flex-end;
      min-inline-size: 0;
    }

    /*
     * The text column. It must be allowed to shrink below its content, or a long name would widen
     * the row instead of ending in an ellipsis.
     */
    .row-content {
      grid-column: text;
      min-inline-size: 0;
    }

    /*
     * The text and the badge group wrap as two items. The text column keeps at least 140px with the
     * mark column; when that and the group do not fit on one line, the group moves whole to the next line, where it starts at
     * the body's left edge, which is the text's left edge. The wrap point follows the inventory
     * panel's own width and the badges' real width, not the viewport.
     */
    .version-body {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: ${space[2]}px ${space[3]}px;
      min-inline-size: 0;
    }

    .version-lines {
      display: grid;
      flex: 1 1 var(--version-lines-min);
      row-gap: ${space[2]}px;
      min-inline-size: var(--version-lines-min);
    }

    /*
     * One line each, ending in an ellipsis. A name is never broken inside a word. The clip is on
     * the block wrapper, since a ui5 Text can be an inline span, and on the Text too, since an
     * ellipsis shows only on the box whose own text overflows (a set name's Text is a block). The
     * clip is only on the inline axis, so the trimmed text keeps its descenders.
     */
    .version-title,
    .version-title [data-ui='Text'],
    .version-secondary,
    .version-secondary [data-ui='Text'] {
      min-inline-size: 0;
      overflow-x: clip;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .version-badges {
      display: flex;
      flex: 0 0 auto;
      flex-wrap: nowrap;
      gap: ${space[1]}px;
      align-items: center;
    }

    /*
     * A row's own buttons, as Pause on a scheduled row of the single list. Above the row's
     * invisible primary action, so a click reaches the button and not the version.
     */
    .version-actions {
      display: flex;
      position: relative;
      z-index: 1;
      flex: 0 0 auto;
      align-items: center;
    }

    .primary-action {
      appearance: none;
      position: absolute;
      margin: 0;
      padding: 0;
      border: 0;
      background: none;
      inset: 0;
      opacity: 0;
    }

    &:hover,
    &:focus-within {
      background-color: ${SELECTION.hoverBackground};
    }

    /*
     * The row's tab stop is its invisible primary action, so its focus ring is drawn on the row.
     */
    &:has(.primary-action:focus-visible, .group-toggle:focus-visible) {
      outline: 2px solid ${color.focusRing};
      outline-offset: -2px;
    }

    /*
     * A checked row: UI 5's low-emphasis selection, pale blue, under the row's own text colours.
     * A group header takes a step stronger, in VariantSetHeader.
     */
    &:has(.atom :checked) {
      background-color: ${SELECTION.checkedBackground};
    }

    /*
     * The row of the version open in the form: UI 5's high-emphasis selection, strong blue with
     * inverted text. It wins over the hover and checked backgrounds. Its marks take their tones'
     * emphasized foreground (the selected StatusMark).
     */
    &&&[data-current] {
      background-color: ${SELECTION.openBackground};
    }

    /*
     * The ghost row of a draft not created yet: open, but not there yet. The pale checked blue
     * with a dashed outline in the open row's blue, under the row's own text colours, so it reads
     * as the open row without claiming a version exists.
     */
    &&&[data-current][data-pending] {
      background-color: ${SELECTION.checkedBackground};
      outline: 1px dashed ${SELECTION.openBackground};
      outline-offset: -2px;
    }

    /* Inside a ghost-only set, the set's one outline stands for the header and the row */
    [data-ghost-set] &&&&[data-pending]:not(:has(.primary-action:focus-visible)) {
      outline: none;
    }

    &&&[data-pending]:has(.primary-action:focus-visible) {
      outline: 2px solid ${color.focusRing};
    }

    /* A ghost row keeps the row's own text colours on its pale background */
    &[data-current]:not([data-pending]) [data-testid='version-title'] {
      color: ${SELECTION.openTitle};
    }

    &[data-current]:not([data-pending]) [data-testid='version-secondary-line'] {
      color: ${SELECTION.openSubtitle};
    }

    /* An empty box's border takes the inverted text colour, so it shows on the blue */
    &[data-current] .selection-checkbox {
      --selection-checkbox-border: ${SELECTION.openTitle};
    }

    /* A checked box inverts on the blue: the light fill with a blue tick, as on UI 5's own */
    &[data-current]
      .selection-checkbox
      input:is(:checked, :indeterminate):not(:disabled, [readonly])
      + span {
      background: ${SELECTION.checkboxTick};
      color: ${SELECTION.checkboxFill};
    }

    &[data-current]
      .selection-checkbox
      input:is(:checked, :indeterminate):not(:disabled, [readonly], :focus-visible)
      + span {
      box-shadow: inset 0 0 0 1px ${SELECTION.checkboxTick};
    }
  `
})
