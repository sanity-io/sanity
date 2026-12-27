import {css} from '#styled-system/css'

/**
 * Caps the menu to the popover height and scrolls the list section. `Menu`'s
 * own `overflow: auto` would scroll the whole popover.
 *
 * `display` and `overflow` use three classes so they beat `Box`'s
 * `&:not([hidden]) { display: block }` and the menu's `overflow: auto` class.
 * The inner `Stack` rule uses the same three classes plus `[data-ui="Stack"]`
 * so it beats `Stack`'s `&&:not([hidden]) { display: grid }` and its `grid-gap`.
 *
 * `--perspective-menu-viewport-inset` is the space kept on each side. Both widths subtract it
 * twice so the menu fits a phone, and they sit in the same three-class block because `Box`
 * resets `min-width: 0` with one class.
 */
export const variantsMenu = css({
  '&&&': {
    '--perspective-menu-viewport-inset': '12px',
    'minWidth': 'min(280px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'maxWidth': 'min(360px, calc(100vw - (var(--perspective-menu-viewport-inset) * 2)))',
    'display': 'flex',
    'flexDirection': 'column',
    'flex': 1,
    'minHeight': 0,
    'maxHeight': '100%',
    'overflow': 'hidden',
  },
  '&&& > [data-ui="Stack"]': {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    gap: 0,
    overflow: 'hidden',
  },
})

/**
 * The leading column of an audience row. It is the box a release row's avatar takes in the
 * releases menu, a size 2 icon (25px) less its `-0.4375rem` margins, so the rows of both pickers
 * are as tall and their titles start at the same inset.
 */
export const audienceMarkSlot = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '11px',
  height: '11px',
})

/**
 * The trailing column of an audience row, for an icon such as the condition mismatch warning. The
 * box a size 1 icon takes (21px), and it never shrinks, so the
 * title truncates before it instead of running under it.
 */
export const audienceTrailingSlot = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '21px',
  height: '21px',
  marginInlineEnd: 'var(--sui-space-1)',
})

/** Positions a variant's detail link over its menu item. */
export const variantMenuItemRow = css({
  position: 'relative',
})
