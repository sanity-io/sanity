import {components, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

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
  /** The size of a `@sanity/ui` 4 heading of size 1. */
  heading1: {
    fontSize: primitives['--sanity-font-heading-1-font-size'],
    lineHeight: primitives['--sanity-font-heading-1-line-height'],
  },
  /** The size of a `@sanity/ui` 4 heading of size 2. */
  heading2: {
    fontSize: primitives['--sanity-font-heading-2-font-size'],
    lineHeight: primitives['--sanity-font-heading-2-line-height'],
  },
})

/**
 * The height of the controls in the navbar: they fill the bar between its padding, so the bar is
 * `--sanity-navbar-height` tall. Astryx sizes a button from `--size-element-md`, and everything
 * below the element that sets it follows. A custom property is not a StyleX style, so this is an
 * inline style.
 */
export const compactControlsStyle = {
  '--size-element-md': `calc(${components['--sanity-navbar-height']} - 2 * ${components['--sanity-navbar-padding']})`,
} as CSSProperties
