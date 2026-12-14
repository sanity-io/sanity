import {css} from '#styled-system/css'

export const headerFlex = css({
  minHeight: '25px',
})

export const breadcrumbsButton = css({
  '&&': {
    '--card-fg-color': '{colors.surface.default.fg}',

    // The width is needed to make the text ellipsis work
    // in the breadcrumbs component
    'maxWidth': '100%',
  },
})
