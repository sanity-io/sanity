import {css} from '#styled-system/css'

export const inlineBox = css({
  '&&': {
    display: 'inline',
    alignItems: 'center',
  },
  '&&[data-changed]': {
    cursor: 'pointer',
  },
})

export const inlineFlexBox = css({
  '&&': {
    display: 'inline-flex',
  },
})

export const previewContainer = css({
  '& [data-inline-box] [data-ui="Text"], & [data-inline-box] [data-ui="Icon"]': {
    opacity: 0.5,
  },
})

export const popoverContainer = css({
  minWidth: '160px',
})
