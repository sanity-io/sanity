import {css} from '#styled-system/css'

/** `@sanity/ui` 5's `Box` `border` is transparent until it gets a colour. */
export const cardBorderColor = css({
  '&&': {
    borderColor: 'var(--card-border-color)',
  },
})
