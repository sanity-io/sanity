import {css} from '#styled-system/css'

export const paneFooter = css({
  // Doubled class: `Layer` sets its own `position: relative`
  '&&': {position: 'sticky'},
  'bottom': 0,
})

export const paneFooterCard = css({
  paddingBottom: 'env(safe-area-inset-bottom)',
})
