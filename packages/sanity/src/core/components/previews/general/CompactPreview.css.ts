import {css} from '#styled-system/css'

// The kit `Flex` sets its own `box-sizing`. 1.5625rem is `PREVIEW_SIZES.compact.media.height`
// (25px) in rem.
export const root = css({
  '&&': {
    height: '1.5625rem',
    boxSizing: 'content-box',
  },
})

export const titleSkeleton = css({
  maxWidth: '10rem',
  width: '80%',
})
