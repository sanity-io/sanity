import * as stylex from '@stylexjs/stylex'
import {type StyleXStyles} from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

// `Parameters<typeof stylex.props>` resolves to `never` under TypeScript 7 (its `this` parameter
// defeats it), and `StyleXStyles` rejects styles with pseudo-element or `when` keys, so the accepted
// values are spelled out: compiled styles and markers (plain objects of class names), dynamic style
// tuples, falsy values and nested arrays of those
type CompiledStyle = Readonly<Record<string, unknown>>
export type StyleXArg =
  | null
  | undefined
  | boolean
  | StyleXStyles
  | CompiledStyle
  | readonly [CompiledStyle, CompiledStyle]
  | ReadonlyArray<StyleXArg>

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
