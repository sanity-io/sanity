import {css} from '#styled-system/css'

const gray = (light: number, dark: number) =>
  `light-dark(var(--sanity-palette-gray-${light}), var(--sanity-palette-gray-${dark}))`

/** The row is as tall as the avatar: 19, 25, 33 or 49 pixels. */
export const avatarHeight = css({
  '&&[data-size="0"]': {minHeight: '19px'},
  '&&[data-size="1"]': {minHeight: '25px'},
  '&&[data-size="2"]': {minHeight: '33px'},
  '&&[data-size="3"]': {minHeight: '49px'},
})

export const timeText = css({
  '&&&': {
    minWidth: 'max-content',
    color: gray(800, 200),
  },
})

export const intentText = css({
  '&&&': {
    color: gray(800, 200),
  },
})

export const innerStack = css({
  'transition': 'opacity 200ms ease',
  '&[data-muted="true"]': {
    transition: 'unset',
    opacity: 0.5,
  },
})

/** The retry button has no surface until it is hovered. */
export const retryButton = css({
  '&&&&:not(:hover)': {
    backgroundColor: 'transparent',
  },
})

/**
 * Where the context menu floats: over the top right corner of the comment. It only shows on hover
 * when hover is supported, otherwise it is always visible.
 */
export const rootStack = css({
  'position': 'relative',

  '@media (hover: hover)': {
    '& [data-ui="ContextMenuBox"]': {
      opacity: 0,
      position: 'absolute',
      right: 0,
      top: 0,
      transform: 'translate(var(--sui-space-1), calc(var(--sui-space-1) * -1))',
    },
    '& [data-ui="ContextMenuBox"]:focus-within': {
      opacity: 1,
    },
    '&:hover [data-ui="ContextMenuBox"]': {
      opacity: 1,
    },
  },

  '&[data-menu-open="true"] [data-ui="ContextMenuBox"]': {
    opacity: 1,
  },
})
