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
  resizer: {position: 'relative'},
  hidden: {display: 'none'},
  inner: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -5,
    width: 9,
    zIndex: 10,
    cursor: 'ew-resize',
  },
  innerDisabled: {cursor: 'auto'},
  border: {
    display: 'block',
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    position: 'absolute',
    top: 0,
    left: 4,
    bottom: 0,
    transitionProperty: 'opacity',
    transitionDuration: '200ms',
  },
  hover: {
    display: 'block',
    position: 'absolute',
    top: 0,
    left: 0,
    width: 9,
    bottom: 0,
    backgroundColor: 'var(--card-border-color)',
    opacity: {
      'default': 0,
      ':hover': {'default': 0, '@media (hover: hover)': 0.2},
    },
    transitionProperty: 'opacity',
    transitionDuration: '150ms',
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
      <div {...stylex.props(styles.inner, disabled && styles.innerDisabled)}>
        <span {...stylex.props(styles.border)} />
        <span {...(disabled ? undefined : stylex.props(styles.hover))} />
      </div>
    </div>
  )
}
