import {css} from '#styled-system/css'

/** The `role="menu"` box. The inset (`padding`) comes from the props engine classes */
export const menu = css({
  outline: 'none',
  overflow: 'auto',
  boxSizing: 'border-box',
  // The menu is the scroll container, so it must not grow past its popover
  maxWidth: '100%',
})

/** What the items stack in. The gap comes from the props engine classes */
export const menuStack = css({
  display: 'flex',
  flexDirection: 'column',
})
