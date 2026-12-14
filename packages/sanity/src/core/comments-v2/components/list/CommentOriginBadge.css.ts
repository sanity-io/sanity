import {css} from '#styled-system/css'

export const iconSlotRoot = css({
  'display': 'flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'flexShrink': 0,
  'width': '11px',
  'height': '11px',

  '& svg': {
    flexShrink: 0,
  },

  // The kit `Icon` takes its color from `--card-fg-color`
  '&[data-status="published"]': {
    '--card-icon-color': 'var(--card-badge-positive-dot-color)',
    '--card-fg-color': 'var(--card-badge-positive-dot-color)',
  },
  '&[data-status="draft"]': {
    '--card-icon-color': 'var(--card-badge-caution-dot-color)',
    '--card-fg-color': 'var(--card-badge-caution-dot-color)',
  },
})
