import * as stylex from '@stylexjs/stylex'

export const menuOverflowStyles = stylex.create({
  /**
   * For the scroll container of a menu list, with `useMenuOverflow`.
   *
   * The list grows to 400px and then scrolls. Rows are 33.5px with 4px between them and the list
   * keeps 4px at each end, so 400px ends roughly half way through the 11th row: the cut row shows
   * there is more. A popover with `constrainSize` caps the menu to the room it has, and the list
   * shrinks with it, since it sits in a flex column with `min-height: 0`.
   *
   * `scroll-padding` keeps a row scrolled into view (by keyboard focus, or by `useMenuOverflow`
   * when the menu opens) 4px from the list's edge, so it never touches the search field above.
   *
   * While rows are hidden beyond an edge of the list (`data-scroll-up`, `data-scroll-down`, set by
   * `useMenuOverflow`), that edge fades: a `--menu-fade-size` gradient from transparent to the
   * menu's background, stuck to the list's visible area. A negative margin cancels its height so
   * it takes no room, and it does not catch the pointer.
   */
  scroller: {
    // The height of each edge fade: one name for the fade, its sticky box and the margin that
    // cancels it
    '--menu-fade-size': '24px',
    'overflowX': 'hidden',
    'overflowY': 'auto',
    'maxHeight': 400,
    'scrollPaddingBlock': 4,
    '::before': {
      content: '""',
      display: 'block',
      flexShrink: 0,
      height: 'var(--menu-fade-size)',
      opacity: {
        'default': 0,
        ':is([data-scroll-up])': 1,
      },
      pointerEvents: 'none',
      position: 'sticky',
      zIndex: 1,
      top: 0,
      marginBottom: 'calc(-1 * var(--menu-fade-size))',
      backgroundImage: 'linear-gradient(to top, transparent, var(--card-bg-color))',
    },
    '::after': {
      content: '""',
      display: 'block',
      flexShrink: 0,
      height: 'var(--menu-fade-size)',
      opacity: {
        'default': 0,
        ':is([data-scroll-down])': 1,
      },
      pointerEvents: 'none',
      position: 'sticky',
      zIndex: 1,
      bottom: 0,
      marginTop: 'calc(-1 * var(--menu-fade-size))',
      backgroundImage: 'linear-gradient(to bottom, transparent, var(--card-bg-color))',
    },
  },
})
