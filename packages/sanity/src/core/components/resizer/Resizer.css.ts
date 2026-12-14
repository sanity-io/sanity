import {css} from '#styled-system/css'

export const resizer = css({
  'position': 'absolute',
  'top': 0,
  'bottom': 0,
  'width': '9px',
  'zIndex': 201,
  'cursor': 'ew-resize',

  '&[data-position="right"]': {right: '-4px'},
  '&[data-position="left"]': {left: '-4px'},

  // Border
  '& > span:nth-child(1)': {
    display: 'block',
    borderLeft: '1px solid var(--card-border-color)',
    position: 'absolute',
    top: 0,
    bottom: 0,
    transition: 'opacity 200ms',
  },
  '&[data-position="right"] > span:nth-child(1)': {right: '4px'},
  '&[data-position="left"] > span:nth-child(1)': {left: '4px'},

  // Hover effect
  '& > span:nth-child(2)': {
    display: 'block',
    position: 'absolute',
    top: 0,
    width: '9px',
    bottom: 0,
    backgroundColor: 'var(--card-border-color)',
    opacity: 0,
    transition: 'opacity 150ms',
  },
  '&[data-position="right"] > span:nth-child(2)': {right: '0px'},
  '&[data-position="left"] > span:nth-child(2)': {left: '0px'},

  '@media (hover: hover)': {
    '&:hover > span:nth-child(2)': {opacity: 0.2},
  },
})
