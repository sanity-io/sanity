import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback, useRef} from 'react'

const styles = stylex.create({
  root: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 9,
    zIndex: 201,
    cursor: 'ew-resize',
  },
  rootRight: {right: -4},
  rootLeft: {left: -4},
  border: {
    display: 'block',
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    position: 'absolute',
    top: 0,
    bottom: 0,
    transitionProperty: 'opacity',
    transitionDuration: '200ms',
  },
  borderRight: {right: 4},
  borderLeft: {left: 4},
  hover: {
    display: 'block',
    position: 'absolute',
    top: 0,
    width: 9,
    bottom: 0,
    backgroundColor: 'var(--card-border-color)',
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover')]: {'default': 0, '@media (hover: hover)': 0.2},
    },
    transitionProperty: 'opacity',
    transitionDuration: '150ms',
  },
  hoverRight: {right: 0},
  hoverLeft: {left: 0},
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

  const right = position === 'right'

  return (
    <div
      {...stylex.props(
        styles.root,
        right ? styles.rootRight : styles.rootLeft,
        stylex.defaultMarker(),
      )}
      onMouseDown={handleMouseDown}
    >
      {/* Border */}
      <span {...stylex.props(styles.border, right ? styles.borderRight : styles.borderLeft)} />

      {/* Hover effect */}
      <span {...stylex.props(styles.hover, right ? styles.hoverRight : styles.hoverLeft)} />
    </div>
  )
}
