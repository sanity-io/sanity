import {css} from '#styled-system/css'

export const threadHeader = css({
  '&&': {
    minHeight: '25px',
  },
})

/** The width is needed to make the text ellipsis work in the breadcrumbs component. */
export const breadcrumbsButton = css({
  '&&&&': {
    maxWidth: '100%',
  },
})
