import {useEffect, useEffectEvent} from 'react'

import {isVisionPasteTarget} from '../../util/isVisionPasteTarget'
import {isInOverlay} from '../util/isInOverlay'
import {matchVisionShortcut, type VisionShortcutId} from '../util/shortcuts'

interface VisionDocumentEventsOptions {
  /** Events outside this element (other studio UI) and in dialogs or popovers are ignored */
  rootElement: HTMLElement | null
  /** Receives the shortcut and its key event, whose target is the element that has focus */
  onShortcut: (shortcut: VisionShortcutId, event: KeyboardEvent) => void
  /**
   * Receives pasted text; returning `true` claims the paste (it is not inserted), so anything
   * that is not a query URL still pastes natively.
   */
  onPaste: (text: string) => boolean
}

/**
 * The tool-wide keyboard shortcuts and the paste-a-query-URL handler, listening on the document
 * so they work wherever the focus is inside the tool.
 */
export function useVisionDocumentEvents({
  rootElement,
  onShortcut,
  onPaste,
}: VisionDocumentEventsOptions): void {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (
      !rootElement ||
      !(event.target instanceof Node) ||
      !rootElement.contains(event.target) ||
      isInOverlay(event.target)
    ) {
      return
    }
    const shortcut = matchVisionShortcut(event)
    if (!shortcut) return
    event.preventDefault()
    event.stopPropagation()
    onShortcut(shortcut, event)
  })

  const handlePaste = useEffectEvent((event: ClipboardEvent) => {
    if (!event.clipboardData || !isVisionPasteTarget(rootElement, event)) return
    if (onPaste(event.clipboardData.getData('text/plain'))) {
      event.preventDefault()
    }
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event)
    const onPasteEvent = (event: ClipboardEvent) => handlePaste(event)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('paste', onPasteEvent)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('paste', onPasteEvent)
    }
  }, [])
}
