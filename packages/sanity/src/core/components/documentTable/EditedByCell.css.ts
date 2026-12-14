import {css} from '#styled-system/css'

/**
 * The container the name collapses against: the editor's name shows when the cell has room, and
 * only the avatar when the column is squeezed narrow. The avatar always carries the name in its
 * tooltip, so nothing is lost when the label is hidden. `width: 100%` is required:
 * `container-type: inline-size` imposes size containment, so without a definite width the element
 * collapses to ~0 (a shrink-to-fit flex item derives no intrinsic width once contained) and the
 * query would report "narrow" always.
 */
export const cellRoot = css({
  containerType: 'inline-size',
  width: '100%',
  minWidth: 0,
})

export const nameText = css({
  'minWidth': 0,
  // The label is a ui5 `Text`, which sets its own `display`
  '@container (max-width: 108px)': {
    '&&': {display: 'none'},
  },
})
