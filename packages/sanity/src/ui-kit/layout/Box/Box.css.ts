import {css} from '#styled-system/css'

/**
 * Shared by `Box`, `Flex`, `Grid`, `Stack`, `Container` and `Card`: a flex or grid item may
 * shrink below its content, and a list rendered as a box has no bullets. A `minWidth` or
 * `minHeight` prop still wins: its rule follows this one in the stylesheet.
 */
export const box = css({
  'minWidth': 0,
  'minHeight': 0,
  '&:is([data-as="ul"], [data-as="ol"])': {listStyle: 'none'},
})
