import {css} from '#styled-system/css'

export const image = css({
  objectFit: 'cover',
  width: '100%',
  height: '180px',
})

/**
 * The horizontal layout lays the image out beside the description from the third viewport size up.
 * The 600px mirrors the third `@sanity/ui` breakpoint, where the card's flex direction turns to row.
 */
export const imageHorizontal = css({
  '@media (min-width: 600px)': {
    width: '50%',
    height: 'auto',
  },
})

export const descriptionRoot = css({
  margin: 'auto 0',
})
