import {css} from '#styled-system/css'

export const codeValue = css({
  fontFamily: 'var(--card-code-family, monospace)',
  overflowWrap: 'anywhere',
})

export const detailValue = css({
  '&&': {
    minWidth: 0,
    textAlign: 'right',
  },
})
