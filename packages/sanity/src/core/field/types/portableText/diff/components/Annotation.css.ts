import {css} from '#styled-system/css'

export const annotationWrapper = css({
  'textDecoration': 'none',
  'display': 'inline',
  'position': 'relative',
  'border': 0,
  'padding': 0,
  'borderBottom': '2px dotted currentColor',
  'boxShadow': 'inset 0 0 0 1px var(--card-border-color)',
  'whiteSpace': 'nowrap',
  'alignItems': 'center',
  'background': 'var(--annotation-bg, transparent)',
  'color': 'var(--annotation-fg, inherit)',
  '&[data-changed]': {
    cursor: 'pointer',
  },
  '&[data-removed]': {
    textDecoration: 'line-through',
  },
})
