import {clsx} from 'clsx'
import {type ElementType} from 'react'

import {type Responsive} from '../../props'
import {box} from '../Box/Box.css'
import {containerLayoutDefs} from '../shared/defs'
import {renderLayout} from '../shared/renderLayout'
import {type BoxDisplay, type BoxOwnProps, type Polymorphic} from '../types'
import {container} from './Container.css'

type ContainerSize = 0 | 1 | 2 | 3 | 4 | 5 | 'auto'

/** @internal */
export type ContainerProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  Omit<BoxOwnProps, 'width'> & {
    as?: T
    display?: Responsive<BoxDisplay>
    /** The `max-width` from the container scale, `2` (960px) by default; `auto` for none */
    size?: Responsive<ContainerSize>
    /**
     * A number or `auto` is the v4 container width (the same as `size`); any other value is a
     * CSS `width`.
     */
    width?: Responsive<string | number>
  }
>

function isContainerWidth(value: unknown): value is number | 'auto' {
  return typeof value === 'number' || value === 'auto'
}

/**
 * Centres its content horizontally and limits its width to a step of the container scale.
 * @internal
 */
export function Container<T extends ElementType = 'div'>({
  display = 'block',
  marginX = 'auto',
  size = 2,
  width,
  ...props
}: ContainerProps<T>) {
  let containerSize: ContainerProps['size'] = size
  let cssWidth: ContainerProps['width']
  if (Array.isArray(width) ? width.some(isContainerWidth) : isContainerWidth(width)) {
    containerSize = width as ContainerSize | readonly ContainerSize[]
  } else {
    cssWidth = width
  }

  return renderLayout(
    'Container',
    clsx(box, container),
    {display, marginX, container: containerSize, width: cssWidth, ...props},
    containerLayoutDefs,
  )
}
