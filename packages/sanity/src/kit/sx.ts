import * as stylex from '@stylexjs/stylex'
import {
  type CompiledStyles,
  type InlineStyles,
  type StyleXArray,
} from '@stylexjs/stylex/lib/types/StyleXTypes'
import {type CSSProperties} from 'react'

/** What `stylex.props()` takes. `Parameters<typeof stylex.props>` resolves to `never` under TS 7. */
export type StyleXArg = StyleXArray<
  null | undefined | boolean | CompiledStyles | Readonly<[CompiledStyles, InlineStyles]>
>

/**
 * `stylex.props()` for elements that also take a `className` or `style` from their caller, which
 * a raw `{...stylex.props()}` spread would overwrite.
 */
export function sx(
  styles: StyleXArg | readonly StyleXArg[],
  className?: string,
  style?: CSSProperties,
): {className?: string; style?: CSSProperties} {
  const props = stylex.props(styles as StyleXArg)
  const merged = [props.className, className].filter(Boolean).join(' ')
  return {
    className: merged || undefined,
    style: props.style || style ? {...props.style, ...style} : undefined,
  }
}
