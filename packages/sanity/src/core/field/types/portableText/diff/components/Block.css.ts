import {css} from '#styled-system/css'

export const restyledBlock = css({
  '&&': {
    borderColor: 'var(--card-border-color)',
    borderStyle: 'dotted',
  },
})

export const restyledContent = css({
  '&&': {
    background: 'var(--annotation-bg, transparent)',
    color: 'var(--annotation-fg, inherit)',
  },
})
