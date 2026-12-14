import {css} from '#styled-system/css'

export const resizer = css({
  'position': 'relative',
  '&[data-hidden]': {display: 'none'},
})

export const resizerInner = css({
  'position': 'absolute',
  'top': 0,
  'bottom': 0,
  'left': '-5px',
  'width': '9px',
  'zIndex': 10,
  'cursor': 'ew-resize',

  '&[data-disabled]': {cursor: 'auto'},

  // Border
  '& > span:nth-child(1)': {
    display: 'block',
    borderLeft: '1px solid var(--card-border-color)',
    position: 'absolute',
    top: 0,
    left: '4px',
    bottom: 0,
    transition: 'opacity 200ms',
  },

  // Hover effect
  '&:not([data-disabled]) > span:nth-child(2)': {
    display: 'block',
    position: 'absolute',
    top: 0,
    left: 0,
    width: '9px',
    bottom: 0,
    backgroundColor: 'var(--card-border-color)',
    opacity: 0,
    transition: 'opacity 150ms',
  },
  '@media (hover: hover)': {
    '&:not([data-disabled]):hover > span:nth-child(2)': {opacity: 0.2},
  },
})
