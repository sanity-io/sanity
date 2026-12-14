import {css} from '#styled-system/css'

export const codeWrapper = css({
  'position': 'relative',
  'width': '100%',
  '& code': {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    position: 'relative',
    maxWidth: '200px',
    color: 'var(--card-code-fg-color)',
    background: 'var(--card-code-bg-color)',
  },
})

export const cardWrapper = css({
  '&&': {
    boxSizing: 'border-box',
  },
})

export const flexWrapper = css({
  '&&': {
    boxSizing: 'border-box',
    textOverflow: 'ellipsis',
    overflow: 'clip',
  },
})

export const leftSection = css({
  '&&': {
    position: 'relative',
    width: '60%',
  },
})
