import {css} from '#styled-system/css'

/** The collapsible section heading: a bare button that reads as the heading text. */
export const documentListSectionToggle = css({
  background: 'none',
  border: 0,
  color: 'inherit',
  cursor: 'pointer',
  font: 'inherit',
  padding: 0,
  width: '100%',
  textAlign: 'left',
})

/**
 * The "Grouped by" line's chip: it fills what's left of the line and cuts a long variant name with
 * an ellipsis instead of wrapping.
 */
export const documentListGroupedByChip = css({
  'overflow': 'hidden',
  'whiteSpace': 'nowrap',
  '& span': {
    maxWidth: '100%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
})
