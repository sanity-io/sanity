import {css} from '#styled-system/css'

export const root = css({
  'height': '100%',

  '& a': {
    color: 'currentColor',
    textDecoration: 'none',
  },

  '& svg[data-sanity-icon]': {
    margin: 0,
  },
})

// 2.0625rem is `PREVIEW_SIZES.default.media.height` (33px) in rem
export const headerFlex = css({
  height: '2.0625rem',
})

export const titleSkeleton = css({
  maxWidth: '10rem',
  width: '80%',
})

export const subtitleSkeleton = css({
  maxWidth: '7.5rem',
  width: '60%',
})
