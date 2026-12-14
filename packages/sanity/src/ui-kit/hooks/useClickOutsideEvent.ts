import {useDebugValue, useEffect, useEffectEvent} from 'react'

/**
 * @public
 */
export type ClickOutsideEventListener = (event: MouseEvent) => void

/**
 * @public
 */
export type ClickOutsideEventElements = (HTMLElement | null | (HTMLElement | null)[])[]

const NO_ELEMENTS: ClickOutsideEventElements = []
const getNoElements = () => NO_ELEMENTS

/**
 * Calls `listener` on a `mousedown` anywhere in the document that lands outside every element
 * `elementsArg` returns. Pass `false` or `undefined` as the listener to turn the hook off.
 * `boundaryElement`, when it returns an element, ignores `mousedown`s outside of that element.
 *
 * @public
 */
export function useClickOutsideEvent(
  listener: ClickOutsideEventListener | false | undefined,
  elementsArg: () => ClickOutsideEventElements = getNoElements,
  boundaryElement?: () => HTMLElement | null,
): void {
  const onEvent = useEffectEvent((evt: MouseEvent) => {
    if (!listener) return

    const target = evt.target
    if (!(target instanceof Node)) return

    const resolvedBoundaryElement = boundaryElement?.()
    if (resolvedBoundaryElement && !resolvedBoundaryElement.contains(target)) return

    const elements = elementsArg().flat()
    for (const el of elements) {
      if (el && (target === el || el.contains(target))) return
    }

    listener(evt)
  })

  const hasListener = Boolean(listener)

  useEffect(() => {
    if (!hasListener) return undefined

    const handleEvent = (evt: MouseEvent) => onEvent(evt)
    document.addEventListener('mousedown', handleEvent)
    return () => {
      document.removeEventListener('mousedown', handleEvent)
    }
  }, [hasListener])

  useDebugValue(listener ? 'MouseDown On' : 'MouseDown Off')
}
