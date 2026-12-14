import {css} from '#styled-system/css'

export const restyledBlock = css({
  '&&': {
    borderStyle: 'dotted',
  },
})

export const restyledContent = css({
  '&&': {
    background: 'var(--annotation-bg, transparent)',
    color: 'var(--annotation-fg, inherit)',
  },
})
