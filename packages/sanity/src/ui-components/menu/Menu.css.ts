import {css} from '#styled-system/css'

/**
 * The content of a `MenuButton` or `MenuGroup`: `@sanity/ui` 5 draws its `role="menu"` list with a
 * 4px inset. A `Menu` inside it sets its own inset (4px by default, as `@sanity/ui` 4 did), so the
 * list gives its own up and the inset is not doubled.
 */
export const menuContent = css({
  '& > [role="menu"]:has(> [data-ui="Menu"]:only-child)': {
    padding: 0,
  },
})
