import {Container, type ContainerProps} from '@sanity/ui'
import {clsx} from 'clsx'
import {type CSSProperties, type ReactNode, type RefAttributes} from 'react'

import {type ContainerWidth} from '../../../ui-components/dialog/containerWidth'
import {popoverContainer, widthVars} from './PopoverContainer.css'

interface PopoverContainerProps extends Omit<ContainerProps, 'width'> {
  children: ReactNode
  className?: string
  style?: CSSProperties
  width?: ContainerWidth
}

// This is a workaround to make sure that the Container gets the correct width when used inside a popover.
// The default Container uses `maxWidth` which doesn't work well with popovers because the popover
// calculates its width based on the content width.
export function PopoverContainer(props: PopoverContainerProps & RefAttributes<HTMLDivElement>) {
  const {className, ref, style, width = [], ...restProps} = props
  const widths = Array.isArray(width) ? width : [width]

  const vars: Record<string, string> = {}
  widths.forEach((val, index) => {
    const widthVar = widthVars[index]
    if (!widthVar) return
    // `'auto'` has no width of its own: the container keeps filling the popover, which is what
    // the browser ended up with when the v4 theme emitted `width: none` for it.
    vars[widthVar] = val === 'auto' ? '100%' : `var(--sanity-container-${val})`
  })

  return (
    <Container
      {...restProps}
      data-ui="PopoverContainer"
      className={clsx(widths.length > 0 && popoverContainer, className)}
      style={{...vars, ...style} as CSSProperties}
      ref={ref}
    />
  )
}
