import {css} from '#styled-system/css'

/**
 * The wrapper `KitProvider` renders. `display: contents` takes it out of the layout, while the
 * variables, `color-scheme` and the text styles it sets still inherit into everything below.
 */
export const root = css({
  display: 'contents',
  fontFamily: '{fonts.sans}',
  color: 'var(--card-fg-color)',
})
