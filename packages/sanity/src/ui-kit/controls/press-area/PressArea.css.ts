import {css} from '#styled-system/css'

export const pressArea = css({
  'appearance': 'none',
  'background': 'none',
  'border': 0,
  'boxSizing': 'border-box',
  'color': 'inherit',
  'cursor': 'pointer',
  'font': 'inherit',
  'margin': 0,
  'padding': 0,
  'textAlign': 'inherit',
  'textDecoration': 'inherit',
  'width': '100%',
  '&:focus-visible': {
    outline: '{sizes.focus-ring.width} solid {colors.focus-ring}',
    outlineOffset: '{spacing.focus-ring.offset}',
  },
  '&:disabled': {cursor: 'default', pointerEvents: 'none'},
  '& [data-ui="Text"], & [data-sanity-icon]': {color: 'inherit'},
})
