import {css} from '#styled-system/css'

export const headerButton = css({
  display: 'block',
  appearance: 'none',
  font: 'inherit',
  background: 'none',
  width: '100%',
  textAlign: 'left',
  border: 0,
  margin: 0,
  padding: 0,
  outline: 'none',
})

export const header = css({
  cursor: 'default',
  lineHeight: 0,
})

export const iconBox = css({
  '& > svg': {
    transform: 'rotate(0)',
    transition: 'transform 100ms',
  },

  '&[data-open] > svg': {
    transform: 'rotate(90deg)',
  },
})
