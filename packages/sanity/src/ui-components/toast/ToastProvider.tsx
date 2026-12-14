import {isValidElement, type ReactNode, use, useLayoutEffect, useMemo, useRef} from 'react'
import {
  ColorSchemeSystemValueContext,
  ColorSchemeValueContext,
  ToastContext,
  type ToastContextValue,
  type ToastParams,
} from 'sanity/_singletons'
import {Toaster, type ToastParams as ToasterParams, useToast as useToaster} from 'ui5'

import {V4ThemeBridge} from '../../core/studio/transitional/V4ThemeBridge'

const TONES = {
  error: 'critical',
  warning: 'caution',
  success: 'positive',
  info: 'neutral',
} as const satisfies Record<NonNullable<ToastParams['status']>, ToasterParams['tone']>

/**
 * The text of a node when it is plain text all the way down (strings, numbers, and elements whose
 * children are plain text), or `null` when reducing it would lose something: a `<Translate>`, or a
 * component that renders its own text.
 */
function plainText(node: ReactNode): string | null {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) {
    let text = ''
    for (const child of node) {
      const childText = plainText(child)
      if (childText === null) return null
      text += childText
    }
    return text
  }
  if (isValidElement<{children?: ReactNode}>(node) && typeof node.type === 'string') {
    return plainText(node.props.children)
  }
  return null
}

/**
 * `@sanity/ui` 5 types `title` and `description` as strings: its screen reader announcement and
 * the dismiss button's label interpolate them, so a node there would read as `[object Object]`. A
 * title that is plain text in markup is passed as that text. Other nodes (translations,
 * components) and descriptions stay nodes, so they render as written; to the interpolation they
 * are empty text, which leaves the announcement to the toast's title. Announcing the text of a
 * component is the remaining v5 gap.
 */
function toToasterParams(
  {closable, description, duration, id, onClose, status, title}: ToastParams,
  scheme: 'light' | 'dark',
): ToasterParams & {title: string} {
  const titleText = typeof title === 'string' ? title : plainText(title)
  // Only the known params go on: `@sanity/ui` 5 spreads any other onto the toast's DOM element,
  // and callers pass extras (`useConditionalToast` passes `enabled` and `delay`)
  return {
    ...(closable !== undefined && {closable}),
    ...(duration !== undefined && {duration}),
    ...(id !== undefined && {id}),
    ...(onClose !== undefined && {onClose}),
    title: titleText ?? (silentInText(inV4Theme(title, scheme)) as string),
    description: silentInText(inV4Theme(description, scheme)) as string | undefined,
    tone: status ? TONES[status] : undefined,
  }
}

/**
 * A node that coerces to empty text. The element itself is frozen, so it is the prototype of a
 * new object: React reads the element through it, and a template literal reads the `toString`.
 */
function silentInText(node: ReactNode): ReactNode {
  if (!isValidElement(node)) return node
  return Object.create(node, {toString: {value: () => ''}}) as ReactNode
}

/**
 * The Toaster draws a toast where this provider sits, which is above the v4 theme of the studio.
 * Content not ported yet from `@sanity/ui` 4 needs that theme, so a node brings its own.
 */
function inV4Theme(node: ReactNode, scheme: 'light' | 'dark'): ReactNode {
  if (node === undefined || node === null || typeof node === 'string') return node
  return <V4ThemeBridge scheme={scheme}>{node}</V4ThemeBridge>
}

function ToastBridge({children}: {children: ReactNode}) {
  const toaster = useToaster()
  const colorScheme = use(ColorSchemeValueContext)
  const systemScheme = use(ColorSchemeSystemValueContext)
  const scheme =
    (colorScheme === 'system' ? systemScheme : colorScheme) === 'dark' ? 'dark' : 'light'
  const schemeRef = useRef<'light' | 'dark'>(scheme)
  // The `push` of `@sanity/ui` 5 is a new function on every render of the Toaster, which is every
  // change of its toasts. Studio code puts `push` in dependency arrays, so hand out one that
  // calls the latest.
  const pushRef = useRef(toaster.push)
  useLayoutEffect(() => {
    pushRef.current = toaster.push
    schemeRef.current = scheme
  })
  const value = useMemo<ToastContextValue>(
    () => ({push: (params) => pushRef.current(toToasterParams(params, schemeRef.current))}),
    [],
  )
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

/** @internal */
export function ToastProvider({children}: {children?: ReactNode}) {
  return (
    <Toaster>
      <ToastBridge>{children}</ToastBridge>
    </Toaster>
  )
}
