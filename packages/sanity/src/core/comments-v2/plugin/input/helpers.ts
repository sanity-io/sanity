import {useEffect, useMemo, useState} from 'react'

import {getClippingScrollParent, getScrollParent} from '../../../util/getScrollParent'

/**
 * A function that creates a DOMRect from an array of elements.
 */
function createDomRectFromElements(elements: Element[]): DOMRect | null {
  if (!elements || !elements.length) return null

  const rects = elements.map((el) => el.getBoundingClientRect())

  const minX = Math.min(...rects.map((r) => r.x)) || 0
  const minY = Math.min(...rects.map((r) => r.y)) || 0
  const maxRight = Math.max(...rects.map((r) => r.right)) || 0
  const maxBottom = Math.max(...rects.map((r) => r.bottom)) || 0

  return {
    x: minX,
    y: minY,
    width: maxRight - minX,
    height: maxBottom - minY,
    top: minY,
    right: maxRight,
    bottom: maxBottom,
    left: minX,
  } as DOMRect
}

interface RectFromElementsHookOptions {
  scrollElement: HTMLElement | null
  disabled: boolean
  selector: string
}

/**
 * A hook that returns a DOMRect from an array of elements.
 * This is needed because the Range Decoration API might render se
 */
function useRectFromElements(props: RectFromElementsHookOptions): DOMRect | null {
  const {scrollElement, disabled, selector} = props
  const [rect, setRect] = useState<DOMRect | null>(null)

  useEffect(() => {
    if (disabled) return undefined

    const handleSetRect = () => {
      const elements = document?.querySelectorAll(selector)
      if (!elements) return

      const nextRect = createDomRectFromElements(Array.from(elements))

      setRect(nextRect)
    }

    handleSetRect()

    if (!scrollElement) return undefined

    scrollElement.addEventListener('wheel', handleSetRect)

    return () => {
      scrollElement.removeEventListener('wheel', handleSetRect)
    }
  }, [scrollElement, disabled, selector])

  return rect
}

export interface ReferenceElementHookOptions {
  scrollElement: HTMLElement | null
  disabled: boolean
  selector: string
}

/**
 * A hook that returns a reference element that can be used to position a popover.
 */
export function useAuthoringReferenceElement(
  props: ReferenceElementHookOptions,
): HTMLElement | null {
  const {scrollElement, disabled, selector} = props

  const rect = useRectFromElements({
    scrollElement,
    disabled,
    selector,
  })

  const element = useMemo((): HTMLElement | null => {
    if (!rect) return null

    return {
      getBoundingClientRect: () => rect,
    } as HTMLElement
  }, [rect])

  return element
}

export function getCurrentSelectionRange(): Range | null {
  const selection = window.getSelection()
  if (selection && selection.rangeCount > 0) {
    return selection.getRangeAt(0).cloneRange()
  }
  return null
}

function getRangeEndRect(range: Range): DOMRect {
  const lineRects = Array.from(range.getClientRects()).filter(({width}) => width > 0)
  return lineRects.at(-1) ?? range.getBoundingClientRect()
}

export function getRangeEndElement(range: Range): Element | null {
  const {endContainer} = range
  return endContainer instanceof Element ? endContainer : endContainer.parentElement
}

function getMeasurableRange(storedRange: Range, editableRoot: Element | null): Range {
  const liveRange = getCurrentSelectionRange()
  if (liveRange?.collapsed === false && editableRoot?.contains(liveRange.endContainer)) {
    return liveRange
  }
  return storedRange
}

/**
 * A reference element on the last line of the selection, measured on every read from the live
 * selection (the editor re-renders text nodes under a stored range) and scoped to the editable root
 * so the popover follows and hides with the editor's scroll containers.
 */
export function createSelectionEndReferenceElement(range: Range): HTMLElement {
  const endElement = getRangeEndElement(range)
  const editableRoot = endElement?.closest('[contenteditable="true"]') ?? null
  return {
    contextElement: editableRoot ?? endElement,
    getBoundingClientRect: () => getRangeEndRect(getMeasurableRange(range, editableRoot)),
  } as unknown as HTMLElement
}

export interface SelectionBoundaries {
  floatingBoundary: HTMLElement | null
  referenceBoundary: HTMLElement | null
}

/**
 * The button flips inside the editor's scroll container, and hides once the selection end leaves
 * the nearest container that clips it: that scroll container, or the pane when the editor grows.
 */
export function getSelectionBoundaries(range: Range): SelectionBoundaries {
  const endElement = getRangeEndElement(range)
  return {
    floatingBoundary: getScrollParent(endElement),
    referenceBoundary: getClippingScrollParent(endElement),
  }
}
