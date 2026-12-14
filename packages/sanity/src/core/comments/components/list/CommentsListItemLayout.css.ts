import {css} from '#styled-system/css'

// `Text` sets its own color, so these doubled rules win over it
export const timeText = css({
  '&&': {
    'minWidth': 'max-content',
    '--card-fg-color': '{colors.palette.gray.800}',
    'color': 'var(--card-fg-color)',
    '_dark': {
      '--card-fg-color': '{colors.palette.gray.200}',
    },
  },
})

export const intentText = css({
  '&&': {
    '--card-fg-color': '{colors.palette.gray.800}',
    'color': 'var(--card-fg-color)',
    '_dark': {
      '--card-fg-color': '{colors.palette.gray.200}',
    },
  },
})

/** A header row is as high as its avatar */
export const avatarMinHeight = {
  0: css({minHeight: '{sizes.size.avatar.0}'}),
  1: css({minHeight: '{sizes.size.avatar.1}'}),
  2: css({minHeight: '{sizes.size.avatar.2}'}),
  3: css({minHeight: '{sizes.size.avatar.3}'}),
}

export const innerStack = css({
  'transition': 'opacity 200ms ease',

  '&[data-muted="true"]': {
    transition: 'unset',
    opacity: 0.5,
  },
})

export const retryCardButton = css({
  '&&:not(:hover)': {
    backgroundColor: 'transparent',
  },
})

/** The floating context menu is the descendant that carries `data-comment-context-menu` */
export const rootStack = css({
  'position': 'relative',

  // Only show the floating layer on hover when hover is supported. Else, the layer is always visible.
  '@media (hover: hover)': {
    '& [data-comment-context-menu]': {
      opacity: 0,
      position: 'absolute',
      right: 0,
      top: 0,
      transform: 'translate({spacing.1}, calc({spacing.1} * -1))',
    },
    '& [data-comment-context-menu]:focus-within': {
      opacity: 1,
    },
    '&:hover [data-comment-context-menu]': {
      opacity: 1,
    },
  },

  '&[data-menu-open="true"] [data-comment-context-menu]': {
    opacity: 1,
  },
})
