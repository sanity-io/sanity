import {css} from '#styled-system/css'

const stickyCard = css.raw({
  position: 'sticky',
  zIndex: 2,
  backgroundColor: 'var(--card-bg-color)',
})

export const stickyTopCard = css(stickyCard, {top: 0})

export const stickyBottomCard = css(stickyCard, {bottom: 0})
