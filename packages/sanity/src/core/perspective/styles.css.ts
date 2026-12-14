import {css} from '#styled-system/css'

/**
 * Extends the clickable area of a control with a pseudo-element.
 * The hit area grows without changing the visual size. The button clips its overflow by default,
 * which would cut the pseudo-element off, so the repeated class lets it overflow.
 */
export const oversizedButton = css({
  '&&&': {
    position: 'relative',
    overflow: 'visible',
    cursor: 'default',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    display: 'block',
    inset: '-4px',
    borderRadius: '9999px',
  },
})

/**
 * A button whose label is a long name: the label shrinks below its content width and ends in an
 * ellipsis, which `@sanity/ui` 5's button text does not do on its own.
 */
export const truncatingButtonLabel = css({
  '& [data-ui="Text"]': {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
})
