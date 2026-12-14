import {css} from '#styled-system/css'

/** Comment avatars show no ring around the image or initials. */
export const commentsAvatar = css({
  '& svg circle': {
    stroke: 'transparent',
  },
})
