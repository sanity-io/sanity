import {css} from '#styled-system/css'

export const mentionSpan = css({
  'fontWeight': '{fontWeights.text.regular}',
  'color': 'var(--card-link-fg-color)',
  'borderRadius': '2px',
  'backgroundColor': '{colors.selectable.default.hovered.bg}',
  'padding': '1px',
  'boxSizing': 'border-box',

  '&[data-active="true"]': {
    backgroundColor: '{colors.selectable.caution.pressed.bg}',
  },
})
