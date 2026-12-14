import {css} from '#styled-system/css'

export const breadcrumbs = css({
  display: 'flex',
  alignItems: 'center',
  listStyle: 'none',
  margin: 0,
  padding: 0,
})

export const collapsedList = css({
  listStyle: 'none',
  margin: 0,
})

export const expandButton = css({
  '&&': {
    margin: '-4px',
  },
})
