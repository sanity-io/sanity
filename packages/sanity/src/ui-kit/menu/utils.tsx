import {type CSSProperties, type Ref} from 'react'

import {resolveProps} from '../props'
import {type PropDefs} from '../props/resolve'
import {type MenuTone} from './types'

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

/** The tone a selectable row paints in: a disabled row and `neutral` are `default` */
export function toneOf(tone: MenuTone, disabled?: boolean): Exclude<MenuTone, 'neutral'> {
  return disabled || tone === 'neutral' ? 'default' : tone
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

/**
 * The class names and the inline custom properties the props engine makes of the props in `defs`,
 * for an element of its own: the classes read the custom properties, so both go on the element.
 */
export function propsOf(
  props: object,
  defs: PropDefs,
): {className: string; style: CSSProperties | undefined} {
  const {className, style} = resolveProps(props, defs)
  return {className, style}
}
