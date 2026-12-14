import {css} from '#styled-system/css'

/* Using px value here to make title/subtitles align with icon */
export const subtitleText = css({
  // Text sets `margin: 0` on itself
  '&&': {
    marginTop: '2px',
  },
})

export const previewWrapper = css({
  height: '25px',
  width: '25px',
  overflow: 'hidden',
})

/**
 * A disabled row: inert colours that the hover and focus emphasis of `@sanity/ui` 5's menu rows do
 * not replace. It is not `:disabled`, so it still takes focus.
 */
export const disabledItem = css({
  '&&': {
    '--sui-background-color': 'transparent',
    '--sui-menu-color': 'var(--sui-inert-foreground)',
    '--sui-menu-color-muted': 'var(--sui-inert-foreground)',
    '--sui-list-color': 'var(--sui-inert-foreground)',
    '--sui-list-color-muted': 'var(--sui-inert-foreground)',
    'cursor': 'default',
  },
})
