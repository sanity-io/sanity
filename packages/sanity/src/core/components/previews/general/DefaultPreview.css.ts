import {css} from '#styled-system/css'

// The kit `Flex` sets its own `box-sizing`. 2.0625rem is `PREVIEW_SIZES.default.media.height`
// (33px) in rem.
export const root = css({
  '&&': {
    height: '2.0625rem',
    boxSizing: 'content-box',
  },
})

export const titleSkeleton = css({
  maxWidth: '10rem',
  width: '80%',
})

export const subtitleSkeleton = css({
  maxWidth: '7.5rem',
  width: '60%',
})
