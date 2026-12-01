import {css} from '#styled-system/css'

/**
 * The space between a variant chip's diamond and its name. The inline chip sets no gap, since a
 * release's glyph carries its own space; the 8px diamond is drawn tip to tip and needs one.
 */
export const variantChipMark = css({
  marginInlineEnd: '4px',
})

/**
 * The lead word ("variant", "release") and its chip as one unit that never breaks and is no wider
 * than the sentence. The chip may shrink below its name (`minWidth: 0`), so a long name truncates
 * next to the word instead of the unit running past the banner's edge.
 */
export const leadWithChip = css({
  'display': 'inline-flex',
  'alignItems': 'baseline',
  'maxWidth': '100%',
  'whiteSpace': 'nowrap',
  'verticalAlign': 'baseline',
  '& > *': {
    minWidth: 0,
  },
})
