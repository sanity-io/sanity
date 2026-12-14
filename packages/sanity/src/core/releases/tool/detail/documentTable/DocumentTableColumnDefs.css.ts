import {css} from '#styled-system/css'

/** Carries its own overflow CSS because the `@sanity/ui` text component's truncation is inert here. */
export const truncatedSpan = css({
  display: 'block',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
})
