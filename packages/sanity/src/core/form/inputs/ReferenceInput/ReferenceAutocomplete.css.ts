import {css} from '#styled-system/css'

/**
 * A list of search results is taller than most of the space below its field. The popover wrapper's
 * placement fallbacks would move such a popover beside the field, filling the viewport, so the
 * results take the side of the field with the most room instead and scroll within it.
 */
export const autocompletePopover = css({
  '&&&': {
    top: 'auto',
    right: 'auto',
    bottom: 'auto',
    left: 'auto',
    positionArea: 'bottom span-right',
    positionTryFallbacks: 'flip-block',
    positionTryOrder: 'most-height',
    maxHeight: '100%',
  },
  '& > div': {
    overflow: 'auto',
    WebkitOverflowScrolling: 'touch',
  },
})

export const noResultsText = css({
  '&&': {
    wordBreak: 'break-word',
  },
})
