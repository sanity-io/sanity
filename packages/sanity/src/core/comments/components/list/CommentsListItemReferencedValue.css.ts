import {css} from '#styled-system/css'

// `COMMENTS_HIGHLIGHT_HUE_KEY` is 'yellow': an unlinked value is gray
export const blockQuoteStack = css({
  'wordBreak': 'break-word',
  'borderLeft': '2px solid {colors.palette.gray.300}',
  '_dark': {borderLeft: '2px solid {colors.palette.gray.700}'},

  '&[data-has-referenced-value]': {
    borderLeft: '2px solid {colors.palette.yellow.300}',
    _dark: {borderLeft: '2px solid {colors.palette.yellow.700}'},
  },
})
