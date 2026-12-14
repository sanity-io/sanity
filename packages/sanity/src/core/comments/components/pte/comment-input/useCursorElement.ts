import {useCallback, useEffect, useLayoutEffect, useState} from 'react'

const EVENT_LISTENER_OPTIONS: AddEventListenerOptions = {passive: true}

interface CursorElementHookOptions {
  disabled: boolean
  rootElement: HTMLElement | null
}

/**
 * Puts a fixed-position element over `rect`. An ancestor with a transform becomes the containing
 * block of a fixed element: the element is measured from the origin and corrected for it, so it is
 * at `rect` wherever it is placed.
 */
function placeAtRect(element: HTMLElement, rect: DOMRect) {
  element.style.left = '0px'
  element.style.top = '0px'
  const origin = element.getBoundingClientRect()
  element.style.left = `${rect.left - origin.left}px`
  element.style.top = `${rect.top - origin.top}px`
  element.style.width = `${rect.width}px`
  element.style.height = `${rect.height}px`
}

/**
 * Returns an element that sits at the text cursor, for a popover to anchor to. CSS anchor
 * positioning needs a real element, so this is a hidden, fixed-position `span` that follows the
 * cursor and lives in `rootElement`, in the same top layer subtree as the popover.
 */
export function useCursorElement(opts: CursorElementHookOptions): HTMLElement | null {
  const {disabled, rootElement} = opts
  const [cursorRect, setCursorRect] = useState<DOMRect | null>(null)
  const [anchorElement] = useState(() => {
    const element = document.createElement('span')
    element.setAttribute('aria-hidden', 'true')
    element.setAttribute('data-ui', 'CursorAnchor')
    element.style.position = 'fixed'
    element.style.pointerEvents = 'none'
    return element
  })

  useLayoutEffect(() => {
    if (!rootElement) return undefined
    rootElement.append(anchorElement)
    return () => anchorElement.remove()
  }, [anchorElement, rootElement])

  useLayoutEffect(() => {
    if (cursorRect) placeAtRect(anchorElement, cursorRect)
  }, [anchorElement, cursorRect])

  const handleSelectionChange = useCallback(() => {
    if (disabled) {
      setCursorRect(null)
      return
    }

    const sel = window.getSelection()

    if (!sel || !sel.isCollapsed || sel.rangeCount === 0) return

    const range = sel.getRangeAt(0)
    const isWithinRoot = rootElement?.contains(range.commonAncestorContainer)

    if (!isWithinRoot) {
      setCursorRect(null)
      return
    }
    const rect = range?.getBoundingClientRect()
    if (rect) {
      setCursorRect(rect)
    }
  }, [disabled, rootElement])

  useEffect(() => {
    document.addEventListener('selectionchange', handleSelectionChange, EVENT_LISTENER_OPTIONS)

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange)
    }
  }, [handleSelectionChange])

  return cursorRect && rootElement ? anchorElement : null
}
