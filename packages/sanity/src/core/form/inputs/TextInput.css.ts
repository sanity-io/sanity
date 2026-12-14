import {css} from '#styled-system/css'

// `@sanity/ui` 5's text area is not resizable; the studio's lets the user drag it taller
export const textArea = css({
  '&&': {
    resize: 'vertical',
  },
})
