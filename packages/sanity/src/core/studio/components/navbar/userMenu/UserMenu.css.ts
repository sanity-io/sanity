import {css} from '#styled-system/css'

export const menu = css({
  '&&': {
    minWidth: '200px',
    maxWidth: '300px',
  },
})

/** The avatar fills the button: v4's `padding={0}`. */
export const avatarButton = css({
  '&&&&': {
    padding: 0,
    minWidth: 0,
    minHeight: 0,
  },
})

/** Holds the provider logo, which sits on the avatar's corner. */
export const avatarBox = css({
  '&&': {
    position: 'relative',
    minWidth: '33px',
    minHeight: '33px',
  },
})
