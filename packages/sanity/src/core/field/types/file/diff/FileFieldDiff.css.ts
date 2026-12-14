import {css} from '#styled-system/css'

export const fileCard = css({
  display: 'block',
  flex: 1,
})

export const sizeDiff = css({
  '--size-diff-positive': 'var(--sanity-color-solid-positive-enabled-bg)',
  '--size-diff-negative': 'var(--sanity-color-solid-critical-enabled-bg)',
  '& [data-number="positive"]': {
    color: 'var(--size-diff-positive)',
  },
  '& [data-number="negative"]': {
    color: 'var(--size-diff-negative)',
  },
})
