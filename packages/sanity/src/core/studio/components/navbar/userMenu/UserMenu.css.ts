import {css} from '#styled-system/css'

export const userMenu = css({
  '&&': {
    minWidth: '200px',
    maxWidth: '300px',
  },
})

export const avatarBox = css({
  '&&': {
    position: 'relative',
    minWidth: '{sizes.size.avatar.2}',
    minHeight: '{sizes.size.avatar.2}',
  },
})
