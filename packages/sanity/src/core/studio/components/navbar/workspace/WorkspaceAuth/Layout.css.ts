import {css} from '#styled-system/css'

// The kit's `Link` sets its colour on a doubled class, and equal specificity falls to the value that
// sorts last (`var(...)` after `inherit`)
export const footerLink = css({
  '&&&': {
    color: 'inherit',
  },
})
