import {css} from '#styled-system/css'

const FOCUS_RING =
  '0 0 0 {sizes.focus-ring.width} var(--card-bg-color), 0 0 0 calc({sizes.focus-ring.width} * 3) var(--card-focus-ring-color)'

/*
 * One class per rule, so that the rule of a call site that doubles its class (`&&`, the migrate
 * skill's way of beating a primitive) always wins. `Text`, `Heading`, `Label` and `Code` style the
 * links inside them with `& a`, which is one element more specific than a class: those rules leave
 * out `[data-ui="Link"]` (`typography.css.ts`), so a `Link` meets no kit rule but its own.
 */

export const link = css({
  'color': 'var(--card-link-color)',
  'borderRadius': '{radii.1}',
  'outline': 'none',
  '&:focus-visible': {boxShadow: FOCUS_RING},
})

export const underlined = css({
  textDecoration: 'underline',
})

export const plain = css({
  'textDecoration': 'none',
  '@media (hover: hover)': {
    '&:hover': {textDecoration: 'underline'},
  },
})
