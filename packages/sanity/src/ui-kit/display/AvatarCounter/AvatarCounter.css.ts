import {css} from '#styled-system/css'

export const counter = css({
  'alignItems': 'center',
  'background': 'var(--card-bg-color)',
  'borderRadius': 'calc(var(--avatar-size) / 2)',
  'boxShadow':
    '0 0 0 {sizes.size.border-width} var(--card-bg-color), inset 0 0 0 {sizes.size.border-width} var(--card-hairline-hard-color)',
  'boxSizing': 'border-box',
  'color': 'var(--card-fg-color)',
  'height': 'var(--avatar-size)',
  'justifyContent': 'center',
  'minWidth': 'var(--avatar-size)',
  'paddingInline': '{spacing.2}',
  'userSelect': 'none',
  '&:not([hidden])': {display: 'flex'},
})
