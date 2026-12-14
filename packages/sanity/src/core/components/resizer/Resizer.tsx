import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback, useRef} from 'react'

const styles = stylex.create({
  root: {
    // The hover effect shows while the pointer is over the handle, on devices that can hover
    '--resizer-hover-opacity': {
      'default': 0,
      '@media (hover: hover)': {
        'default': 0,
        ':hover': 0.2,
      },
    },
    'bottom': 0,
    'cursor': 'ew-resize',
    'position': 'absolute',
    'top': 0,
    'width': 9,
    'zIndex': 201,
  },
  right: {
    right: -4,
  },
  left: {
    left: -4,
  },
  border: {
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    bottom: 0,
    display: 'block',
    position: 'absolute',
    top: 0,
    transition: 'opacity 200ms',
  },
  borderRight: {
    right: 4,
  },
  borderLeft: {
    left: 4,
  },
  hover: {
    backgroundColor: 'var(--card-border-color)',
    bottom: 0,
    display: 'block',
    opacity: 'var(--resizer-hover-opacity)',
    position: 'absolute',
    top: 0,
    transition: 'opacity 150ms',
    width: 9,
  },
  hoverRight: {
    right: 0,
  },
  hoverLeft: {
    left: 0,
  },
})

export function Resizer(props: {
  onResize: (delta: number) => void
  onResizeStart: () => void
  position: 'left' | 'right'
}) {
  const {onResize, onResizeStart, position} = props

  const mouseXRef = useRef(0)

  const handleMouseDown = useCallback(
    (event: MouseEvent) => {
      event.preventDefault()

      mouseXRef.current = event.pageX

      onResizeStart()

      const handleMouseMove = (e: globalThis.MouseEvent) => {
        e.preventDefault()
        onResize(mouseXRef.current - e.pageX)
      }

      const controller = new AbortController()
      const handleMouseUp = () => controller.abort()

      const {signal} = controller
      window.addEventListener('mousemove', handleMouseMove, {signal})
      window.addEventListener('mouseup', handleMouseUp, {signal})
    },
    [onResize, onResizeStart],
  )

  return (
    <div
      {...stylex.props(styles.root, position === 'right' ? styles.right : styles.left)}
      onMouseDown={handleMouseDown}
    >
      {/* Hover effect */}
      <span
        {...stylex.props(styles.hover, position === 'right' ? styles.hoverRight : styles.hoverLeft)}
      />

      {/* Border */}
      <span
        {...stylex.props(
          styles.border,
          position === 'right' ? styles.borderRight : styles.borderLeft,
        )}
      />
    </div>
  )
}
