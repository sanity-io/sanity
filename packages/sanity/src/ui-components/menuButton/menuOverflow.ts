import * as stylex from '@stylexjs/stylex'

const FADE_SIZE = '24px'

const styles = stylex.create({
  /**
   * For the scroll container of a menu list, with `useMenuOverflow`.
   *
   * The list grows to 400px and then scrolls. Rows are 33.5px with 4px between them and the list
   * keeps 4px at each end, so 400px ends roughly half way through the 11th row: the cut row shows
   * there is more. A popover with `constrainSize` caps the menu to the room it has, and the list
   * shrinks with it, since it sits in a flex column with `min-height: 0`.
   *
   * `scroll-padding` keeps a row scrolled into view (by keyboard focus, or by `useMenuOverflow` when
   * the menu opens) 4px from the list's edge, so it never touches the search field above.
   *
   * While rows are hidden beyond an edge of the list (`useMenuOverflow` sets `--menu-fade-up` and
   * `--menu-fade-down`, and the `data-scroll-up` and `data-scroll-down` attributes), that edge
   * fades: a gradient from transparent to the menu's background, stuck to the list's visible area.
   * A negative margin cancels its height so it takes no room, and it does not catch the pointer.
   */
  scroller: {
    'overflowX': 'hidden',
    'overflowY': 'auto',
    'maxHeight': '400px',
    'scrollPaddingBlock': '4px',
    '::before': {
      content: '""',
      display: 'block',
      flexShrink: 0,
      height: FADE_SIZE,
      marginBottom: `calc(-1 * ${FADE_SIZE})`,
      opacity: 'var(--menu-fade-up, 0)',
      pointerEvents: 'none',
      position: 'sticky',
      top: 0,
      zIndex: 1,
      backgroundImage: `linear-gradient(to top, transparent, var(--menu-fade-color, var(--sanity-color-surface-default-bg)))`,
    },
    '::after': {
      content: '""',
      display: 'block',
      flexShrink: 0,
      height: FADE_SIZE,
      marginTop: `calc(-1 * ${FADE_SIZE})`,
      opacity: 'var(--menu-fade-down, 0)',
      pointerEvents: 'none',
      position: 'sticky',
      bottom: 0,
      zIndex: 1,
      backgroundImage: `linear-gradient(to bottom, transparent, var(--menu-fade-color, var(--sanity-color-surface-default-bg)))`,
    },
  },
})

/** A StyleX style for the scroll container of a menu list: pass it to `stylex.props` or `xstyle`. */
export const menuOverflowScroller = styles.scroller
