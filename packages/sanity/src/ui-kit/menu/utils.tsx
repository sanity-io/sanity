import {
  isValidElement,
  type ElementType,
  type ReactNode,
  type CSSProperties,
  type Ref,
  useEffect,
  useRef,
} from 'react'
import {isValidElementType} from 'react-is'

import {resolveProps} from '../props'
import {type PropDefs} from '../props/resolve'

/** @internal */
export function setRef<T>(ref: Ref<T> | undefined, value: T | null): void | (() => void) {
  if (typeof ref === 'function') return ref(value)
  if (ref) ref.current = value
  return undefined
}

/**
 * The value at the base breakpoint of a responsive prop. Parts of the menu family (`fontSize`,
 * `radius` on the popup) take a single value, so an array contributes its first defined entry.
 */
export function baseValue<T>(
  value: T | readonly (T | null | undefined)[] | undefined,
): T | undefined {
  if (!Array.isArray(value)) return value as T | undefined
  return (
    (value as readonly (T | null | undefined)[]).find((v) => v !== null && v !== undefined) ??
    undefined
  )
}

/** An icon given as an element, or as a component to render without props */
export function renderIcon(icon: ElementType | ReactNode): ReactNode {
  if (isValidElement(icon)) return icon
  if (isValidElementType(icon)) {
    const Icon = icon as ElementType
    return <Icon />
  }
  return null
}

/** @internal */
export function isFocusable(element: HTMLElement): boolean {
  if (element instanceof HTMLButtonElement) return !element.disabled
  return !element.hasAttribute('data-disabled')
}

function domPath(rootElement: HTMLElement, element: HTMLElement): number[] {
  const path: number[] = []
  let current: HTMLElement = element
  while (current !== rootElement) {
    const parent = current.parentElement
    if (!parent) return path
    path.unshift(Array.from(parent.childNodes).indexOf(current))
    if (parent === rootElement) return path
    current = parent
  }
  return path
}

/** Sorts `elements` in place by their position in the DOM below `rootElement` */
export function sortElements(rootElement: HTMLElement | null, elements: HTMLElement[]): void {
  if (!rootElement) return
  const paths = new Map(elements.map((element) => [element, domPath(rootElement, element)]))
  elements.sort((a, b) => {
    const pathA = paths.get(a) ?? []
    const pathB = paths.get(b) ?? []
    const length = Math.max(pathA.length, pathB.length)
    for (let i = 0; i < length; i += 1) {
      const indexA = pathA[i] ?? -1
      const indexB = pathB[i] ?? -1
      if (indexA !== indexB) return indexA - indexB
    }
    return 0
  })
}

/** Calls `listener` when a key goes down anywhere in the window, with the latest `listener` */
export function useGlobalKeyDown(listener: ((event: KeyboardEvent) => void) | false | undefined) {
  const listenerRef = useRef(listener)
  useEffect(() => {
    listenerRef.current = listener
  })
  const active = Boolean(listener)
  useEffect(() => {
    if (!active) return undefined
    const handler = (event: KeyboardEvent) => {
      const current = listenerRef.current
      if (current) current(event)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [active])
}

/** Calls `listener` when the pointer goes down outside every element `getElements` returns */
export function useClickOutside(
  listener: ((event: MouseEvent) => void) | false | undefined,
  getElements: () => (HTMLElement | null | undefined)[],
) {
  const listenerRef = useRef(listener)
  const getElementsRef = useRef(getElements)
  useEffect(() => {
    listenerRef.current = listener
    getElementsRef.current = getElements
  })
  const active = Boolean(listener)
  useEffect(() => {
    if (!active) return undefined
    const handler = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      for (const element of getElementsRef.current()) {
        if (element && (element === target || element.contains(target))) return
      }
      const current = listenerRef.current
      if (current) current(event)
    }
    window.addEventListener('mousedown', handler)
    return () => window.removeEventListener('mousedown', handler)
  }, [active])
}

/** The class names the props engine makes of the props in `defs`, for an element of its own */
export function propsClassName(props: object, defs: PropDefs): string {
  return resolveProps(props as {className?: string; style?: CSSProperties}, defs).className
}
