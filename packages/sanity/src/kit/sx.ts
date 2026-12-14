import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

// `Parameters<typeof stylex.props>` resolves to `never` (its `this` parameter defeats it), and
// `StyleXStyles` rejects styles with pseudo-element or `when` keys, so the accepted values are
// spelled out: compiled styles and markers, which are plain objects of class names, and falsy values
type StyleXArg = null | undefined | boolean | Readonly<Record<string, unknown>>

/**
 * `stylex.props()` for elements that also take a `className` or `style` from their caller, which
 * a raw `{...stylex.props()}` spread would overwrite.
 */
export function sx(
  styles: StyleXArg | readonly StyleXArg[],
  className?: string,
  style?: CSSProperties,
): {className?: string; style?: CSSProperties} {
  const props = stylex.props(styles as never)
  const merged = [props.className, className].filter(Boolean).join(' ')
  return {
    className: merged || undefined,
    style: props.style || style ? {...props.style, ...style} : undefined,
  }
}
