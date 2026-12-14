import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {Layer} from '../../../core/astryx'
import {usePaneLayout} from './usePaneLayout'

const styles = stylex.create({
  root: {
    'position': 'relative',
    'width': 1,
    'minWidth': 1,
    '::before': {
      content: '""',
      display: 'block',
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      width: 1,
      backgroundColor: 'var(--card-border-color)',
    },
  },
  // The 9px grab area is centred on the 1px line. The hover and drag highlight is the border
  // colour at 20% on the divider itself, so it needs no pseudo element of its own.
  enabled: {
    'cursor': 'ew-resize',
    'width': 9,
    'minWidth': 9,
    'marginBlock': 0,
    'marginInline': -4,
    'backgroundColor': {
      'default': 'transparent',
      ':hover': 'color-mix(in srgb, var(--card-border-color) 20%, transparent)',
    },
    'transitionProperty': 'background-color',
    'transitionDuration': '150ms',
    '::before': {
      left: 4,
    },
  },
  dragging: {
    backgroundColor: 'color-mix(in srgb, var(--card-border-color) 20%, transparent)',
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
      {...stylex.props(
        styles.root,
        !disabled && styles.enabled,
        !disabled && dragging && styles.dragging,
      )}
      data-disabled={disabled ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      onMouseDown={handleMouseDown}
    />
  )
}
