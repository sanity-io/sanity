import {css} from '#styled-system/css'

/**
 * A thread's surface: the soft gray of the comments panel, or the comment highlight hue while
 * the thread is selected.
 */
export const threadCard = css({
  '&&': {
    backgroundColor: 'light-dark(var(--sanity-palette-gray-50), var(--sanity-palette-gray-900))',
  },
  '&&[data-active="true"]': {
    backgroundColor:
      'light-dark(var(--sanity-palette-yellow-50), var(--sanity-palette-yellow-900))',
  },
})

/**
 * A thread in the list. `data-active` is set when the comment is selected, `data-hovered` when
 * the mouse is over it. Hover is read from the attribute instead of `:hover`, so the context menu
 * stays visible while the pointer is over its (portalled) menu items.
 */
export const listItemCard = css({
  'position': 'relative',

  '&:has(> [data-ui="GhostButton"]:focus:focus-visible)': {
    boxShadow:
      'inset 0 0 0 1px var(--card-border-color), 0 0 0 1px var(--card-bg-color), 0 0 0 2px var(--card-focus-ring-color)',
  },

  '&:not([data-active="true"])': {
    '@media (hover: hover)': {
      '&[data-hovered="true"] [data-root-menu="true"]': {
        opacity: 1,
      },
    },
  },
})

export const expandButton = css({
  '&&&&': {
    fontWeight: 'var(--sanity-font-text-weight-medium)',
  },
})

export const ghostButton = css({
  opacity: 0,
  position: 'absolute',
  inset: 0,
})
