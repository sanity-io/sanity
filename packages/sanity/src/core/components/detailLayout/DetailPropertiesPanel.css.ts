import {css} from '#styled-system/css'

/**
 * The panel sizes to its content (so a short two-row panel doesn't leave a wide empty gap), up to
 * the `max-width` the component sets.
 *
 * `margin-top` drops the panel by the title's top half-leading so its top border lines up with the
 * title's visible cap-height beside it (a text line-box is taller than its glyphs, so the title cap
 * sits a few px below its layout top). Compensating on the panel, moving it down, rather than
 * lifting the title up avoids clipping the title's caps under an overflow-hidden header. The title
 * is size 4 text, so the offset follows the size 4 type metrics of the theme.
 */
export const propertiesPanel = css({
  width: 'fit-content',
  marginTop:
    'calc((var(--sanity-font-text-4-line-height) - var(--sanity-font-text-4-font-size)) / 2)',
})

/**
 * One grid per section so every row shares column tracks and stays aligned:
 *  - glyph (auto), only present when the section has glyphs
 *  - label (max-content), sizes to the widest label, so labels never truncate and values start on
 *    one clean left edge
 *  - value (minmax(0, 1fr)), takes the rest; min-width: 0 lets a long value truncate in its column
 * `grid-auto-rows` keeps every row on an even minimum height.
 */
export const sectionGrid = css({
  'display': 'grid',
  'alignItems': 'center',
  'columnGap': '12px',
  'rowGap': '6px',
  'gridAutoRows': 'minmax(25px, auto)',
  'gridTemplateColumns': 'max-content minmax(0, 1fr)',
  '&[data-has-glyphs]': {
    gridTemplateColumns: 'auto max-content minmax(0, 1fr)',
  },
})

export const glyphCell = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '20px',
})

export const sectionTitle = css({
  textTransform: 'uppercase',
})
