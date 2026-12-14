import {css} from '#styled-system/css'

export const inlineBox = css({
  '&&:not([data-hidden])': {
    display: 'inline',
  },
})

/** The quote's left rule is in the comment highlight hue while the value exists, gray when not. */
export const blockQuote = css({
  '&&': {
    borderLeft:
      '2px solid light-dark(var(--sanity-palette-gray-300), var(--sanity-palette-gray-700))',
    wordBreak: 'break-word',
  },
  '&&[data-referenced="true"]': {
    borderLeftColor:
      'light-dark(var(--sanity-palette-yellow-300), var(--sanity-palette-yellow-700))',
  },
})
