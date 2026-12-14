import {css} from '#styled-system/css'

export const rootFlex = css({
  'minHeight': '100%',

  // media[3]
  '@media (max-width: 1200px)': {
    position: 'relative',
  },
})

// `Layer` sets `position: relative`
export const sidebarLayer = css({
  'display': 'flex',
  'flexDirection': 'column',
  'height': '100%',
  'width': '360px',
  'borderLeft': '1px solid var(--card-border-color)',
  'boxSizing': 'border-box',
  'overflow': 'hidden',

  'boxShadow':
    '0px 6px 8px -4px var(--card-shadow-umbra-color), 0px 12px 17px -1px var(--card-shadow-penumbra-color)',

  // media[3]
  '@media (max-width: 1200px)': {
    '&&': {
      bottom: 0,
      position: 'absolute',
      right: 0,
      top: 0,
    },
  },

  // media[1]
  '@media (max-width: 600px)': {
    borderLeft: 0,
    minWidth: '100%',
    left: 0,
  },
})
