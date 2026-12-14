import {css} from '#styled-system/css'

export const overlay = css({
  '&&': {
    backgroundColor: 'var(--card-backdrop-color)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
})

/**
 * 12vh is the offset from the top, 16px the space of the search input, 735px and 800px the
 * maximum height and width of the popover (`POPOVER_*` in `../constants`).
 */
export const searchCard = css({
  '&&': {
    display: 'flex',
    flexDirection: 'column',
    left: '50%',
    maxHeight: 'min(calc(100vh - 12vh - 16px), 735px)',
    position: 'absolute',
    top: '12vh',
    width: 'min(calc(100vw - 32px), 800px)',
  },
})
