import * as stylex from '@stylexjs/stylex'
import {
  type FunctionComponent,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react'
import {PresentationPanelsContext} from 'sanity/_singletons'

import {usePanelId} from './usePanelId'

const styles = stylex.create({
  resizer: {
    position: 'relative',
  },
  hidden: {
    display: 'none',
  },
  inner: {
    bottom: 0,
    left: -5,
    position: 'absolute',
    top: 0,
    width: 9,
    zIndex: 10,
  },
  cursorResize: {
    cursor: 'ew-resize',
  },
  cursorAuto: {
    cursor: 'auto',
  },
  border: {
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    bottom: 0,
    display: 'block',
    left: 4,
    position: 'absolute',
    top: 0,
    transitionDuration: '200ms',
    transitionProperty: 'opacity',
  },
  hoverEffect: {
    backgroundColor: 'var(--card-border-color)',
    bottom: 0,
    display: 'block',
    left: 0,
    opacity: {
      'default': 0,
      '@media (hover: hover)': {
        'default': 0,
        ':hover': 0.2,
      },
    },
    position: 'absolute',
    top: 0,
    transitionDuration: '150ms',
    transitionProperty: 'opacity',
    width: 9,
  },
})

export const PanelResizer: FunctionComponent<{
  id?: string
  order: number
  disabled?: boolean
  hidden?: boolean
}> = function ({id: propId, order, disabled = false, hidden = false}) {
  const el = useRef<HTMLDivElement>(null)

  const context = use(PresentationPanelsContext)

  if (context === null) {
    throw Error(`Panel components must be rendered within a PanelGroup container`)
  }

  const id = usePanelId(propId)

  const {activeResizer, drag, startDragging, stopDragging, registerElement, unregisterElement} =
    context

  const isDragging = activeResizer === id

  if (context === null) {
    throw Error(`Panel components must be rendered within a PanelGroup container`)
  }

  const onMouseDown = useCallback(
    (event: ReactMouseEvent) => {
      // Don't drag from a disabled/hidden resizer: the drag effect bails, stranding activeResizer.
      if (disabled || hidden) return
      startDragging(id, event.nativeEvent)
    },
    [disabled, hidden, id, startDragging],
  )

  const onDrag = useCallback(
    (e: MouseEvent) => {
      drag(id, e)
    },
    [id, drag],
  )

  const onDragStop = useCallback(() => {
    el.current!.blur()
    stopDragging()
  }, [stopDragging])

  useEffect(() => {
    if (!isDragging || disabled) return

    // Set styles to prevent text selection and force an ew-resize cursor whilst
    // dragging. Return a reset callback so we can revert to any values that
    // might have been present before dragging started.
    function setDocumentStyles() {
      const bodyStyle = document.body.style
      const documentStyle = document.documentElement.style

      const {cursor} = documentStyle
      const {userSelect} = bodyStyle

      documentStyle.cursor = 'ew-resize'
      bodyStyle.userSelect = 'none'

      return () => {
        if (cursor) documentStyle.cursor = cursor
        else documentStyle.removeProperty('cursor')

        if (userSelect) bodyStyle.userSelect = userSelect
        else bodyStyle.removeProperty('user-select')
      }
    }

    const resetDocumentStyles = setDocumentStyles()
    window.addEventListener('mousemove', onDrag)
    window.addEventListener('mouseup', onDragStop)
    window.addEventListener('contextmenu', onDragStop)

    // oxlint-disable-next-line consistent-return
    return () => {
      resetDocumentStyles()
      window.removeEventListener('mousemove', onDrag)
      window.removeEventListener('mouseup', onDragStop)
      window.removeEventListener('contextmenu', onDragStop)
    }
  }, [disabled, isDragging, onDrag, onDragStop])

  useLayoutEffect(() => {
    registerElement(id, {id, order, type: 'resizer', el})

    return () => {
      unregisterElement(id)
    }
  }, [id, order, registerElement, unregisterElement])

  return (
    <div
      {...stylex.props(styles.resizer, hidden && styles.hidden)}
      onMouseDown={onMouseDown}
      ref={el}
    >
      <div {...stylex.props(styles.inner, disabled ? styles.cursorAuto : styles.cursorResize)}>
        <span {...stylex.props(styles.border)} />
        {!disabled && <span {...stylex.props(styles.hoverEffect)} />}
      </div>
    </div>
  )
}
