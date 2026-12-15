import {css} from '#styled-system/css'

/** Set inline by `EventsTimeline` to the `listMaxHeight` it was given */
export const listMaxHeightVar = '--timeline-list-max-height'

export const listWrapper = css({
  maxHeight: 'var(--timeline-list-max-height)',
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
