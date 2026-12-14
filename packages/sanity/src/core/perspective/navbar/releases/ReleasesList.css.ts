import {css} from '#styled-system/css'

const stuck = css.raw({
  position: 'sticky',
  zIndex: 2,
  background: 'var(--card-bg-color)',
})

export const stickyTop = css(stuck, {top: 0})

export const stickyBottom = css(stuck, {bottom: 0})
