import * as stylex from '@stylexjs/stylex'

export const layoutStyles = stylex.create({
  /**
   * The `min-width: 0; min-height: 0` that `@sanity/ui`'s `Box`, `Flex` and `Grid` set on
   * themselves: a flex or grid child may shrink below its content, which is what lets truncated
   * text and scrolling lists give way.
   */
  shrinkable: {
    minHeight: 0,
    minWidth: 0,
  },
  /** A flex child that takes the space the other children leave. */
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    minWidth: 0,
  },
  /** A flex child that keeps its content size. */
  fixed: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
    minHeight: 0,
    minWidth: 0,
  },
})
