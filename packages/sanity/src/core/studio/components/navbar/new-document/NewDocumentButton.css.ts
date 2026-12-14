import {css} from '#styled-system/css'

/**
 * The dialog sits at the top of the screen. Centered, it would jump around as the list of
 * templates changes height while the user filters it.
 */
export const dialog = css({
  '&&&': {
    marginBlockStart: '1rem',
    marginBlockEnd: 'auto',
  },
})

/** Holds the search field and the list. It is the focus lock of the popover. */
export const root = css({
  display: 'flex',
  flexDirection: 'column',
  flexBasis: '0%',
  flexGrow: 1,
  height: '100%',
})

export const headerBox = css({
  '&&': {
    minHeight: 'max-content',
  },
})

/**
 * The list is as tall as `--max-items` rows of `--item-height` and some padding, and no shorter
 * than one row.
 */
export const popoverList = css({
  '&&': {
    '--list-padding': '0.5rem',
    'position': 'relative',
    'maxHeight': 'calc(var(--item-height) * var(--max-items) + var(--list-padding))',
    'minHeight': 'var(--item-height)',
  },
})
