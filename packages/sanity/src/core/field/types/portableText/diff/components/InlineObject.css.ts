import {css} from '#styled-system/css'

export const inlineObjectWrapper = css({
  '&&': {
    display: 'inline',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    alignItems: 'center',
    backgroundColor: 'var(--annotation-bg, var(--card-bg-color))',
    color: 'var(--annotation-fg, var(--card-fg-color))',
  },
  '&&[data-removed]': {
    textDecoration: 'line-through',
  },
})

export const inlineObjectBorder = css({
  '&&': {
    boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
  },
})

export const inlineObjectRadius1 = css({
  '&&': {
    borderRadius: 'var(--sui-radius-1)',
  },
})

export const inlineObjectRadius2 = css({
  '&&': {
    borderRadius: 'var(--sui-radius-2)',
  },
})
