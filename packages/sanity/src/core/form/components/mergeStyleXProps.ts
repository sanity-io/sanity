import {type CSSProperties} from 'react'

/**
 * Merges the `className` and `style` that `stylex.props()` returns with the ones a caller passed,
 * so a component that spreads its rest props on an element keeps honouring both.
 *
 * @internal
 */
export function mergeStyleXProps(
  sx: {className?: string; style?: CSSProperties},
  props: {className?: string; style?: CSSProperties},
): {className?: string; style?: CSSProperties} {
  const className = [props.className, sx.className].filter(Boolean).join(' ') || undefined
  const style = sx.style || props.style ? {...sx.style, ...props.style} : undefined

  return {className, style}
}
