import {css} from '#styled-system/css'

export const annotationAuthor = css({
  '&&': {
    backgroundColor: 'var(--annotation-bg)',
    color: 'var(--annotation-fg)',
    borderRadius: 'calc(23px / 2)',
  },
})

export const annotationAuthorName = css({
  '&&': {
    color: 'var(--annotation-fg)',
  },
})

export const tooltipContent = css({
  minWidth: '240px',
})
