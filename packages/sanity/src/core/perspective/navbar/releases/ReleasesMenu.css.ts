import {css} from '#styled-system/css'

/**
 * Keeps the filter pinned and scrolls the release list once the menu is full.
 *
 * `Menu` is a `Box`: `display: block` is `&:not([hidden])` (0,2,0) and
 * `overflow: auto` is one class. Three classes beat both.
 *
 * The inner `Stack` sets `display: grid` with `&&:not([hidden])` (0,3,0) and
 * `grid-gap` from its gap. Three classes on this menu plus `[data-ui="Stack"]`
 * beat both, so the stack stays a gapless column.
 *
 * `--perspective-menu-viewport-inset` is the space kept on each side. Both widths subtract it
 * twice so the menu fits a phone, and they sit in the same three-class block because `Box`
 * resets `min-width: 0` with one class.
 */
export const globalPerspectiveMenu = css({
  '&&&': {
    '--perspective-menu-viewport-inset': '12px',
    'minWidth': 'min(280px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'maxWidth': 'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'display': 'flex',
    'flexDirection': 'column',
    'overflow': 'hidden',
  },
  '&&& > [data-ui="Stack"]': {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    overflow: 'hidden',
  },
})

/**
 * The variants beta's menu layout: the layer line runs through the centre of the 21px leading
 * column of each row, and section labels start where release titles start.
 */
export const releasesMenuVariantsLayout = css({
  '--releases-indicator-left': '16px',
  '--releases-label-indent': '33px',
})

/**
 * The variants beta's list scrolls as one: Published, Drafts, the releases and the footer actions
 * are rows of a single scroll, none pinned. It grows past the shared 400px menu cap (two classes
 * beat `menuOverflowScroller`'s one) so more than a few releases show at once; the popover's
 * `constrainSize` still fits it to the window.
 */
export const releasesMenuScroller = css({
  '&&': {
    maxHeight: 'min(720px, 75vh)',
  },
})

/**
 * The lock of a scheduled release in the variants beta's menu. At rest it is muted; on the
 * selected fill the muted grey almost vanishes into the accent colour, so it takes the row's text
 * colour.
 */
export const releasesMenuLockIcon = css({
  '[data-ui="MenuItem"][data-selected] &': {
    '& svg': {
      '--icon-color': 'var(--card-fg-color)',
      'color': 'var(--card-fg-color)',
    },
  },
})

export const releasesMenuItemIcon = css({
  '&&:not([hidden])': {
    display: 'inline',
  },
})
