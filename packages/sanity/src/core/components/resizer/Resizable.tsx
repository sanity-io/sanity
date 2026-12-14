import * as stylex from '@stylexjs/stylex'
import {
  type CSSProperties,
  type ElementType,
  type HTMLProps,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'

import {Resizer} from './Resizer'

interface ResizableProps {
  as?: ElementType
  flexBasis?: CSSProperties['flexBasis']
  flexGrow?: CSSProperties['flexGrow']
  flexShrink?: CSSProperties['flexShrink']
  minWidth: number
  maxWidth: number
  initialWidth?: number
  resizerPosition?: 'left' | 'right'
}

const styles = stylex.create({
  root: {
    flex: 1,
    paddingLeft: 1,
    position: 'relative',
  },
})

/**
 * @internal
 * Provides a resizable container with a resizer handle.
 */
export function Resizable(props: ResizableProps & Omit<HTMLProps<HTMLDivElement>, 'as' | 'ref'>) {
  const {
    as: Component = 'div',
    children,
    className,
    flexBasis,
    flexGrow,
    flexShrink,
    // Dropped, as it always was: the root sets its own style
    style: _style,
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

  const {className: rootClassName, style: rootStyle} = stylex.props(styles.root)
  const style = useMemo(
    () => ({
      ...rootStyle,
      flexBasis,
      flexGrow,
      flexShrink,
      ...(targetWidth ? {flex: 'none', width: targetWidth} : {minWidth, maxWidth}),
    }),
    [rootStyle, flexBasis, flexGrow, flexShrink, minWidth, maxWidth, targetWidth],
  )

  return (
    <Component
      {...restProps}
      className={[rootClassName, className].filter(Boolean).join(' ')}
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
    </Component>
  )
}
