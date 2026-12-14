import {css} from '#styled-system/css'

const FOCUS_RING =
  '0 0 0 {sizes.focus-ring.width} var(--card-bg-color), 0 0 0 calc({sizes.focus-ring.width} * 3) var(--card-focus-ring-color)'

/*
 * A link inside `Text`, `Heading` or `Code` meets their `& a` rules, which are one element more
 * specific than a class: every rule here is doubled to win over them.
 */

export const link = css({
  '&&': {
    'color': 'var(--card-link-color)',
    'borderRadius': '{radii.1}',
    'outline': 'none',
    '&:focus-visible': {boxShadow: FOCUS_RING},
  },
})

export const underlined = css({
  '&&': {textDecoration: 'underline'},
})

export const plain = css({
  '&&': {
    'textDecoration': 'none',
    '@media (hover: hover)': {
      '&:hover': {textDecoration: 'underline'},
    },
  },
})
