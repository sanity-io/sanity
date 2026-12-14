import {type KeyboardEvent, type RefObject, useCallback, useEffect, useRef, useState} from 'react'

import {isFocusable, sortElements} from './utils'

function focusableOf(elements: HTMLElement[]): HTMLElement[] {
  return elements.filter(isFocusable)
}

/**
 * The state of a menu: which of its items is active (the one that has the focus, or the pointer),
 * the items in DOM order, and the keys that move between them. The same model as `@sanity/ui` v4:
 * Base UI's menu items cannot host the arbitrary children a studio menu has (a search field, rows
 * that are links), so the roving focus is the menu's own.
 *
 * @internal
 */
export function useMenuController(options: {
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
  originElement?: HTMLElement | null
  shouldFocus?: 'first' | 'last' | null
  rootElementRef: RefObject<HTMLDivElement | null>
}) {
  const {onKeyDown, originElement, shouldFocus, rootElementRef} = options
  const elementsRef = useRef<HTMLElement[]>([])
  const [activeIndex, setActiveIndexState] = useState(-1)
  const activeIndexRef = useRef(activeIndex)
  const [activeElement, setActiveElement] = useState<HTMLElement | null>(null)

  const setActiveIndex = useCallback((nextActiveIndex: number) => {
    setActiveIndexState(nextActiveIndex)
    activeIndexRef.current = nextActiveIndex
    setActiveElement(elementsRef.current[nextActiveIndex] || null)
  }, [])

  const mount = useCallback(
    (element: HTMLElement | null, selected?: boolean) => {
      if (!element) return () => {}
      if (elementsRef.current.indexOf(element) === -1) {
        elementsRef.current.push(element)
        sortElements(rootElementRef.current, elementsRef.current)
      }
      if (selected) setActiveIndex(elementsRef.current.indexOf(element))
      return () => {
        const index = elementsRef.current.indexOf(element)
        if (index > -1) elementsRef.current.splice(index, 1)
      }
    },
    [rootElementRef, setActiveIndex],
  )

  useEffect(() => () => setActiveIndex(-1), [setActiveIndex])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Tab') {
        if (originElement) originElement.focus()
        return
      }

      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        event.stopPropagation()
        const focusable = focusableOf(elementsRef.current)
        const element = event.key === 'Home' ? focusable[0] : focusable[focusable.length - 1]
        if (element) setActiveIndex(elementsRef.current.indexOf(element))
        return
      }

      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault()
        event.stopPropagation()
        const focusable = focusableOf(elementsRef.current)
        if (focusable.length === 0) return
        const focusedElement = elementsRef.current[activeIndexRef.current]
        const focusedIndex = focusable.indexOf(focusedElement)
        const step = event.key === 'ArrowUp' ? -1 : 1
        const nextIndex = (focusedIndex + step + focusable.length) % focusable.length
        setActiveIndex(elementsRef.current.indexOf(focusable[nextIndex]))
        return
      }

      onKeyDown?.(event)
    },
    [onKeyDown, originElement, setActiveIndex],
  )

  const handleItemMouseEnter = useCallback(
    (event: {currentTarget: HTMLElement}) => {
      setActiveIndex(elementsRef.current.indexOf(event.currentTarget))
    },
    [setActiveIndex],
  )

  const handleItemMouseLeave = useCallback(() => {
    setActiveIndex(-2)
    rootElementRef.current?.focus()
  }, [rootElementRef, setActiveIndex])

  useEffect(() => {
    if (!rootElementRef.current) return undefined
    const rafId = requestAnimationFrame(() => {
      if (activeIndex === -1) {
        if (shouldFocus === 'first') {
          const element = focusableOf(elementsRef.current)[0]
          if (element) setActiveIndex(elementsRef.current.indexOf(element))
        }
        if (shouldFocus === 'last') {
          const focusable = focusableOf(elementsRef.current)
          const element = focusable[focusable.length - 1]
          if (element) setActiveIndex(elementsRef.current.indexOf(element))
        }
      } else {
        elementsRef.current[activeIndex]?.focus()
      }
    })
    return () => cancelAnimationFrame(rafId)
  }, [activeIndex, rootElementRef, setActiveIndex, shouldFocus])

  return {
    activeElement,
    activeIndex,
    handleItemMouseEnter,
    handleItemMouseLeave,
    handleKeyDown,
    mount,
  }
}
