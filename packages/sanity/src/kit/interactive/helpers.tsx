import {
  type ChangeEvent,
  type CSSProperties,
  type ElementType,
  isValidElement,
  type ReactNode,
  type Ref,
  type RefCallback,
} from 'react'
import {isValidElementType} from 'react-is'

import {sx} from '../sx'
import {type StyleXArg} from './types'

/** Renders a v4 `icon` prop: a component to instantiate, or a node to render as it is. */
export function renderIcon(icon: ElementType | ReactNode): ReactNode {
  if (icon === undefined || icon === null || icon === false) return null
  if (isValidElement(icon)) return icon
  if (isValidElementType(icon)) {
    const Icon = icon as ElementType
    return <Icon />
  }
  return icon as ReactNode
}

/** Sets every ref to the node: a callback ref for components that take several refs. */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node) => {
    const cleanups: Array<() => void> = []
    for (const ref of refs) {
      if (typeof ref === 'function') {
        const cleanup = ref(node)
        if (typeof cleanup === 'function') cleanups.push(cleanup)
      } else if (ref) {
        ref.current = node
      }
    }
    return () => {
      for (const cleanup of cleanups) cleanup()
    }
  }
}

type Resolvable<V> = V | ((state: never) => V | undefined) | undefined

function resolve<S, V>(value: Resolvable<V>, state: S): V | undefined {
  return typeof value === 'function' ? (value as (state: S) => V | undefined)(state) : value
}

function sameState<S>(a: S, b: S): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false
  const keys = Object.keys(a)
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) =>
      Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
    )
  )
}

/**
 * The `className` and `style` of a UI SDK part whose styles depend on its state. UI SDK parts take
 * both as functions of the state, so a StyleX condition that would need an attribute selector is
 * a plain JS condition instead. `compute` runs once per state: the part asks for `className` and
 * `style` separately, and both read the same result.
 */
export function stateStyles<S>(
  compute: (state: S) => StyleXArg | readonly StyleXArg[],
  className?: Resolvable<string>,
  style?: Resolvable<CSSProperties>,
): {className: (state: S) => string | undefined; style: (state: S) => CSSProperties | undefined} {
  let last: {state: S; own: ReturnType<typeof sx>} | undefined
  const own = (state: S) => {
    if (!last || !sameState(last.state, state)) last = {state, own: sx(compute(state))}
    return last.own
  }
  return {
    className: (state) =>
      [own(state).className, resolve(className, state)].filter(Boolean).join(' ') || undefined,
    style: (state) => {
      const callerStyle = resolve(style, state)
      const ownStyle = own(state).style
      return ownStyle || callerStyle ? {...ownStyle, ...callerStyle} : undefined
    },
  }
}

/**
 * The part of a `ChangeEvent<HTMLInputElement>` the v4 inputs' call sites read (`currentTarget.checked`,
 * `currentTarget.value`, `currentTarget.name`), for UI SDK parts that report a new state instead of
 * dispatching a native `change` event.
 */
export function createChangeEvent<T extends HTMLElement = HTMLInputElement>(
  target: Partial<Record<'checked' | 'value' | 'name' | 'id' | 'type' | 'indeterminate', unknown>>,
  nativeEvent: Event | undefined,
): ChangeEvent<T> {
  const event = nativeEvent ?? new Event('change')
  const currentTarget = {...target} as unknown as EventTarget & T
  return {
    nativeEvent: event,
    target: currentTarget,
    currentTarget,
    bubbles: event.bubbles,
    cancelable: event.cancelable,
    defaultPrevented: event.defaultPrevented,
    eventPhase: event.eventPhase,
    isTrusted: event.isTrusted,
    timeStamp: event.timeStamp,
    type: 'change',
    preventDefault: () => event.preventDefault(),
    isDefaultPrevented: () => event.defaultPrevented,
    stopPropagation: () => event.stopPropagation(),
    isPropagationStopped: () => false,
    persist: () => {},
  } as unknown as ChangeEvent<T>
}
