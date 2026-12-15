import {css} from '#styled-system/css'

// The kit `Icon` takes its colour from `--card-fg-color`, which its own class sets
export const errorIcon = css({
  '&&': {
    '--card-icon-color': 'var(--card-badge-critical-icon-color)',
    'color': 'var(--card-badge-critical-icon-color)',
  },
})

export const warningIcon = css({
  '&&': {
    '--card-icon-color': 'var(--card-badge-caution-icon-color)',
    'color': 'var(--card-badge-caution-icon-color)',
  },
})

export const infoIcon = css({
  '&&': {
    '--card-icon-color': 'var(--card-badge-primary-icon-color)',
    'color': 'var(--card-badge-primary-icon-color)',
  },
})
