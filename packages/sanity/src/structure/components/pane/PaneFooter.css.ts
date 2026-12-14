import {css} from '#styled-system/css'

export const paneFooterRoot = css({
  bottom: 0,
})

export const paneFooterCard = css({
  paddingBottom: 'env(safe-area-inset-bottom)',
  backgroundColor: 'var(--card-bg-color)',
  color: 'var(--card-fg-color)',
})
