import {css} from '#styled-system/css'

export const root = css({
  position: 'relative',
})

export const targetCard = css({
  height: '100%',
})

// `&&`: the kit Layer sets `position: relative`
export const overlay = css({
  '&&': {
    position: 'absolute',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    top: '-2px',
    left: '-2px',
    right: '-2px',
    bottom: '-2px',
    backgroundColor: 'var(--card-bg-color)',
    opacity: 0.8,
  },
})
