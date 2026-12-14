import {css} from '#styled-system/css'

// 4.5625rem is `PREVIEW_SIZES.detail.media` (73px) in rem
export const rootFlex = css({
  height: '4.5625rem',
})

export const statusBox = css({
  whiteSpace: 'nowrap',
})

export const mediaSkeleton = css({
  width: '4.5625rem',
  height: '4.5625rem',
})

/* 80% of 200px */
export const titleSkeleton = css({
  maxWidth: '10rem',
  width: '80%',
})

/* 60% of 200px */
export const subtitleSkeleton = css({
  maxWidth: '7.5rem',
  width: '60%',
})

/* 90% of 200px */
export const descriptionSkeleton = css({
  maxWidth: '11.25rem',
  width: '90%',
})

// The kit `Text` sets its own `color`. The max height is two lines of text size 1.
export const descriptionText = css({
  '&&': {
    color: 'var(--card-muted-fg-color)',
    maxHeight: 'calc({lineHeights.text.1} * 2)',
  },
})
