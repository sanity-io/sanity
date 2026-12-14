import {
  type ChangeEvent,
  type CSSProperties,
  type ElementType,
  isValidElement,
  type ReactNode,
  type Ref,
  type RefCallback,
  useEffect,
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
    // Returning a cleanup makes React 19 skip the `null` call on detach, so the cleanup detaches
    // every ref itself: its own cleanup, or `null` for a callback ref without one or an object ref
    const cleanups: Array<() => void> = []
    for (const ref of refs) {
      if (typeof ref === 'function') {
        const cleanup = ref(node)
        cleanups.push(typeof cleanup === 'function' ? cleanup : () => ref(null))
      } else if (ref) {
        ref.current = node
        cleanups.push(() => {
          ref.current = null
        })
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

type NativeControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/**
 * Keeps the native control's validity in step with a v4 `customValidity` prop: a message makes it
 * invalid for the form and `''` clears it. `getControl` is read after every render, so it can find
 * a control the UI SDK renders beside its part.
 */
export function useCustomValidity(
  getControl: () => NativeControl | null | undefined,
  customValidity: string | undefined,
): void {
  useEffect(() => {
    getControl()?.setCustomValidity(customValidity ?? '')
  })
}

/**
 * The hidden native input the UI SDK renders right after a `Checkbox` or `Switch` button, which is
 * what takes part in forms. Absent while the part is unmounted.
 */
export function hiddenInputOf(button: HTMLElement | null | undefined): HTMLInputElement | null {
  const sibling = button?.nextElementSibling
  return sibling instanceof HTMLInputElement ? sibling : null
}

/**
 * Marks the textarea the UI SDK `Select` renders after its content (its `select-form-input`) as
 * `readonly` while the select is read-only. The part never sets the attribute, so, with only the
 * `aria-hidden` and `tabindex` it has, a read-only select would still show up as an editable text
 * control to anything that looks for one. `getAnchor` returns the last node the kit renders inside
 * the `Select` root, which the textarea follows.
 */
export function useReadOnlyFormInput(
  getAnchor: () => Element | null | undefined,
  readOnly: boolean | undefined,
): void {
  useEffect(() => {
    const sibling = getAnchor()?.nextElementSibling
    if (sibling instanceof HTMLTextAreaElement && sibling.dataset.slot === 'select-form-input') {
      sibling.readOnly = Boolean(readOnly)
    }
  })
}

/**
 * A `ChangeEvent` for a control the UI SDK reports on without dispatching a native `change`:
 * `target` and `currentTarget` are the native control itself, so `.checked`, `.value`, `.name`,
 * `.form` and `.validity` read as they do in v4.
 */
export function createChangeEvent<T extends NativeControl>(
  control: T,
  nativeEvent: Event | undefined,
): ChangeEvent<T> {
  const event = nativeEvent ?? new Event('change')
  return {
    nativeEvent: event,
    target: control,
    currentTarget: control,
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
  }
}

type ControlState = Partial<Pick<HTMLInputElement, 'checked' | 'indeterminate' | 'value'>>

/**
 * Runs `onChange` with the control already holding the new state, like a native `change` event, and
 * then puts it back: the UI SDK writes the new state when the caller accepts it, and a controlled
 * caller that refuses leaves the control as it was.
 */
export function emitChange<T extends NativeControl>(
  control: T,
  next: ControlState,
  nativeEvent: Event | undefined,
  onChange: ((event: ChangeEvent<T>) => void) | undefined,
): void {
  const previous = Object.fromEntries(
    Object.keys(next).map((key) => [key, Reflect.get(control, key)]),
  )
  Object.assign(control, next)
  try {
    onChange?.(createChangeEvent(control, nativeEvent))
  } finally {
    Object.assign(control, previous)
  }
}
