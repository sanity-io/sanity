import {clsx} from 'clsx'
import {type ComponentType, type CSSProperties} from 'react'

import {borderWidthVar, focusRing, radiusVar} from './withFocusRing.css'

type ClassAndStyle = {className?: string; style?: CSSProperties}

/** @internal */
export type WithFocusRingProps = {
  $border?: boolean
  $radius?: number
}

/**
 * Wraps a component that takes `className` and `style`, and paints a focus ring on it, drawn as a
 * box shadow so it does not shift the layout.
 */
export function withFocusRing<Props>(Component: ComponentType<Props>) {
  const Ring = Component as ComponentType<ClassAndStyle>

  return function WithFocusRing({
    $border,
    $radius,
    className,
    style,
    ...props
  }: Props & ClassAndStyle & WithFocusRingProps) {
    return (
      <Ring
        {...props}
        className={clsx(focusRing, className)}
        style={{
          [radiusVar]: `var(--sui-radius-${$radius ?? 1})`,
          [borderWidthVar]: $border ? '1px' : '0px',
          ...style,
        }}
      />
    )
  }
}
