import {css} from '#styled-system/css'

/** Set inline on the list wrapper to cap its height. */
export const listMaxHeightVar = '--timeline-list-max-height'

export const listWrapper = css({
  maxHeight: `var(${listMaxHeightVar})`,
  minWidth: '244px',
})

export const root = css({
  'opacity': 0,
  'pointerEvents': 'none',
  'transition': 'opacity 0.2s',
  '&[data-visible]': {
    opacity: 1,
    pointerEvents: 'auto',
  },
})
