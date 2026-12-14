import {css} from '#styled-system/css'

/**
 * Column headers are semibold so the header row reads clearly as a header, distinct from the row
 * content below, especially on sparse, single-column tables. For sortable headers (rendered as a
 * button, whose label weight isn't a prop) the same weight is forced onto the button's label.
 * The class repeats to win over the unlayered `@sanity/ui` button styles.
 */
export const sortHeaderButton = css({
  '&&&&, &&&& *': {
    fontWeight: 600,
  },
})

export const stickyHeader = css({
  position: 'sticky',
  top: 0,
  zIndex: 1,
})
