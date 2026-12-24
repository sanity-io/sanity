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

/**
 * The heading's collapse chevron, drawn as the menus draw icons: the 25px `@sanity/icons` glyph box
 * centred in a 13px slot. The glyph's own side bearing then falls outside the slot, so the chevron
 * starts on the list's content edge, where "Grouped by" starts.
 */
export const documentListSectionChevron = css({
  'display': 'inline-flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'width': '13px',
  'height': '13px',
  'color': 'var(--card-muted-fg-color)',
  '& svg': {
    display: 'block',
    width: '25px',
    height: '25px',
    flexShrink: 0,
  },
})
