import {css} from '#styled-system/css'

/**
 * Disable the focus ring for the object block. The left border of the fieldset highlights
 * instead, for level > 0, to signal that you have focused on the object.
 */
export const rootStack = css({
  '&:focus': {
    outline: 'none',
  },
})
