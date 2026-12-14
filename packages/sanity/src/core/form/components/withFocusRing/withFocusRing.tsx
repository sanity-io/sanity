import {clsx} from 'clsx'
import {type ComponentProps, type ComponentType} from 'react'

import {
  withFocusRingBorder,
  withFocusRingBorderless,
  withFocusRingRadius,
  withFocusRingRoot,
} from './withFocusRing.css'

export function withFocusRing<C extends ComponentType<any>>(component: C) {
  const Component: ComponentType<{className?: string}> = component

  return function WithFocusRing(props: ComponentProps<C> & {$border?: boolean; $radius?: number}) {
    const {$border, $radius, className, ...rest} = props

    return (
      <Component
        {...(rest as object)}
        className={clsx(
          withFocusRingRoot,
          $border ? withFocusRingBorder : withFocusRingBorderless,
          withFocusRingRadius[$radius ?? 1],
          className,
        )}
      />
    )
  }
}
