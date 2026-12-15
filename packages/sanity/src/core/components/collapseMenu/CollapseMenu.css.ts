import {css} from '#styled-system/css'

// 3px is `FOCUS_RING_PADDING`. The kit `Flex` sets its own `box-sizing`.
export const outerFlex = css({
  '&&': {
    padding: '3px',
    margin: '-3px',
    boxSizing: 'border-box',
  },
})

export const rootFlex = css({
  borderRadius: 'inherit',
  position: 'relative',
})

export const rowFlex = css({
  'width': 'max-content',

  '&[data-hidden="true"]': {
    visibility: 'hidden',
    position: 'relative',
    marginTop: '-1px',
    height: '1px',
  },
})

export const option = css({
  'listStyle': 'none',
  'display': 'flex',
  'whiteSpace': 'nowrap',

  '&[data-hidden="true"]': {
    opacity: 0,
    visibility: 'hidden',
  },
})
