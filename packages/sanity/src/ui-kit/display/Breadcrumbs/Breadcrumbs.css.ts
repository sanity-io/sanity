import {css} from '#styled-system/css'

export const breadcrumbs = css({
  alignItems: 'center',
  display: 'flex',
  lineHeight: 0,
  listStyle: 'none',
  margin: 0,
  padding: 0,
  whiteSpace: 'nowrap',
})

export const item = css({
  listStyle: 'none',
})

/** The expand button is a small bleed `Button`: the negative margin keeps the trail's height */
export const expand = css({
  margin: 'calc({spacing.1} * -1)',
})

export const hiddenItems = css({
  display: 'grid',
  gridAutoRows: 'min-content',
  gridTemplateColumns: 'minmax(0, 1fr)',
  listStyle: 'none',
  margin: 0,
  overflow: 'auto',
})
