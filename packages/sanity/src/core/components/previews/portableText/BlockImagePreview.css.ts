import {css} from '#styled-system/css'

export const headerFlex = css({
  whiteSpace: 'nowrap',
})

/**
 * The frame of the image: it takes the height of the image from `--media-card-ratio`, the height
 * as a percentage of the width, and shows a checkered background behind transparent images.
 */
export const mediaCard = css({
  'backgroundColor': 'var(--card-bg-color)',
  'backgroundImage':
    'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
  'backgroundPosition': '50% 50%',
  'backgroundSize': 'var(--sui-space-3) var(--sui-space-3)',
  'color': 'var(--card-fg-color)',
  'paddingBottom': 'calc(var(--media-card-ratio) * 1%)',

  '& > span': {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
})
