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

type Resolvable<S, V> = V | ((state: S) => V | undefined) | undefined

function resolve<S, V>(value: Resolvable<S, V>, state: S): V | undefined {
  return typeof value === 'function' ? (value as (state: S) => V | undefined)(state) : value
}

/**
 * The `className` and `style` of a UI SDK part whose styles depend on its state. UI SDK parts take
 * both as functions of the state, so a StyleX condition that would need an attribute selector is
 * a plain JS condition instead.
 */
export function stateStyles<S>(
  compute: (state: S) => StyleXArg | readonly StyleXArg[],
  className?: Resolvable<S, string>,
  style?: Resolvable<S, CSSProperties>,
): {className: (state: S) => string | undefined; style: (state: S) => CSSProperties | undefined} {
  return {
    className: (state) => sx(compute(state), resolve(className, state)).className,
    style: (state) => sx(compute(state), undefined, resolve(style, state)).style,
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
