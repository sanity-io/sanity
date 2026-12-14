import {Box, type BoxProps, type LayoutProps} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ElementType, type HTMLProps, useCallback, useMemo, useRef, useState} from 'react'

import {resizable} from './Resizable.css'
import {Resizer} from './Resizer'

interface ResizableProps {
  minWidth: number
  maxWidth: number
  initialWidth?: number
  resizerPosition?: 'left' | 'right'
}

/**
 * @internal
 * Provides a resizable container with a resizer handle.
 */
export function Resizable(
  props: ResizableProps &
    Omit<BoxProps<ElementType>, 'maxWidth' | 'minWidth'> &
    Omit<HTMLProps<HTMLDivElement>, 'as' | keyof LayoutProps>,
) {
  const {
    as,
    children,
    className,
    minWidth,
    maxWidth,
    initialWidth,
    resizerPosition = 'right',
    ...restProps
  } = props
  const [element, setElement] = useState<HTMLDivElement | null>(null)
  const elementWidthRef = useRef<number>(undefined)
  const [targetWidth, setTargetWidth] = useState<number | undefined>(initialWidth)

  const handleResizeStart = useCallback(() => {
    elementWidthRef.current = element?.offsetWidth
  }, [element])

  const handleResize = useCallback(
    (deltaX: number) => {
      const w = elementWidthRef.current
      if (!w) return
      if (resizerPosition === 'right') {
        setTargetWidth(Math.min(Math.max(w - deltaX, minWidth), maxWidth))
      } else {
        setTargetWidth(Math.min(Math.max(w + deltaX, minWidth), maxWidth))
      }
    },
    [minWidth, maxWidth, resizerPosition],
  )

  const style = useMemo(
    () => (targetWidth ? {flex: 'none', width: targetWidth} : {minWidth, maxWidth}),
    [minWidth, maxWidth, targetWidth],
  )

  return (
    <Box
      flexBasis="0%"
      flexGrow={1}
      flexShrink={1}
      {...restProps}
      as={as}
      className={clsx(resizable, className)}
      ref={setElement}
      style={style}
    >
      {resizerPosition === 'left' && (
        <Resizer onResize={handleResize} onResizeStart={handleResizeStart} position="left" />
      )}
      {children}
      {resizerPosition === 'right' && (
        <Resizer onResize={handleResize} onResizeStart={handleResizeStart} position="right" />
      )}
    </Box>
  )
}
