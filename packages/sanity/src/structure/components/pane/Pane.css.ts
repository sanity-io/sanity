import {css} from '#styled-system/css'

/**
 * Renders a border to the right side of each pane without taking up physical space.
 */
export const pane = css({
  outline: 'none',
  boxShadow: '1px 0 0 var(--card-border-color)',
})
