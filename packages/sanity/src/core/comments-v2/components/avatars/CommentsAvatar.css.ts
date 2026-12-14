import {css} from '#styled-system/css'

/**
 * Comment avatars show no ring around the image or initials. Doubled to win over `StudioAvatar`'s
 * own `circle[data-ring]` and `circle[data-inner]` strokes.
 */
export const commentsAvatar = css({
  '&& circle[data-ring], && circle[data-inner]': {
    stroke: 'transparent',
  },
})
