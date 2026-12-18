import {css} from '#styled-system/css'

export const documentBox = css({
  position: 'relative',
})

export const mobileFooterSpacing = css({
  '@media (max-width: 600px)': {
    paddingBottom: '5rem',
  },
})

export const scroller = css({
  height: '100%',
})

export const scrollerEnabled = css({
  overflow: 'auto',
  position: 'relative',
  scrollBehavior: 'smooth',
  outline: 'none',
})
