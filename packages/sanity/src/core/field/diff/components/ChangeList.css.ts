import {css} from '#styled-system/css'

export const changeListWrapper = css({
  '&&': {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
})
