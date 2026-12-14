import * as stylex from '@stylexjs/stylex'
import {
  type CompiledStyles,
  type InlineStyles,
  type StyleXArray,
  type StyleXStyles,
} from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

/** What `stylex.props()` takes, plus the `xstyle` styles a caller passes. */
export type StyleXArg =
  | StyleXArray<
      null | undefined | boolean | CompiledStyles | Readonly<[CompiledStyles, InlineStyles]>
    >
  | StyleXStyles

/**
 * `stylex.props()` for elements that also take a `className` or `style` from their caller, which
 * a raw `{...stylex.props()}` spread would overwrite.
 */
export function sx(
  styles: StyleXArg,
  className?: string,
  style?: CSSProperties,
): {className?: string; style?: CSSProperties} {
  const props = stylex.props(styles as StyleXArray<CompiledStyles>)
  const merged = [props.className, className].filter(Boolean).join(' ')
  return {
    className: merged || undefined,
    style: props.style || style ? {...props.style, ...style} : undefined,
  }
}
