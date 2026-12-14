import {css} from '#styled-system/css'

export const mention = css({
  'fontWeight': 'var(--sanity-font-text-weight-regular)',
  'color': 'var(--card-link-fg-color)',
  'borderRadius': '2px',
  'backgroundColor': 'var(--card-muted-bg-color)',
  'padding': '1px',
  'boxSizing': 'border-box',
  '&[data-active="true"]': {
    backgroundColor: 'var(--sanity-color-selectable-caution-pressed-bg)',
  },
})

export const mentionSkeleton = css({
  width: '10ch',
})
