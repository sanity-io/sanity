import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {Layer} from '../../../kit'
import {usePaneLayout} from './usePaneLayout'

const styles = stylex.create({
  root: {
    position: 'relative',
    width: 1,
    minWidth: 1,
  },
  rule: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'var(--card-border-color)',
  },
  resizable: {
    cursor: 'ew-resize',
    width: 9,
    minWidth: 9,
    marginTop: 0,
    marginBottom: 0,
    marginLeft: -4,
    marginRight: -4,
  },
  resizableRule: {
    left: 4,
  },
  highlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 9,
    bottom: 0,
    backgroundColor: 'var(--card-border-color)',
    opacity: {'default': 0, ':hover': 0.2},
    transitionProperty: 'opacity',
    transitionDuration: '150ms',
  },
  highlightDragging: {
    opacity: 0.2,
  },
})

/**
 *
 * @hidden
 * @beta This API will change. DO NOT USE IN PRODUCTION.
 */
export function PaneDivider({
  disabled,
  element,
}: {
  disabled?: boolean
  element: HTMLElement | null
}) {
  const {resize} = usePaneLayout()
  const [dragging, setDragging] = useState(false)

  const handleMouseDown = useCallback(
    (event: any) => {
      if (!element) return

      setDragging(true)

      event.preventDefault()

      const startX = event.pageX

      resize('start', element, 0)

      const handleMouseMove = (e: MouseEvent) => {
        e.preventDefault()

        const deltaX = e.pageX - startX

        resize('move', element, deltaX)
      }

      const handleMouseUp = (e: MouseEvent) => {
        e.preventDefault()

        setDragging(false)

        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)

        resize('end', element, 0)
      }

      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    },
    [element, resize],
  )

  return (
    <Layer
      data-disabled={disabled ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      onMouseDown={handleMouseDown}
      xstyle={[styles.root, !disabled && styles.resizable]}
    >
      <div {...stylex.props(styles.rule, !disabled && styles.resizableRule)} />
      {!disabled && (
        <div {...stylex.props(styles.highlight, dragging && styles.highlightDragging)} />
      )}
    </Layer>
  )
}
