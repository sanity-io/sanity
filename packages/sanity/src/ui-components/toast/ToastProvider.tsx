import {type ReactNode, use, useLayoutEffect, useMemo, useRef} from 'react'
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
 * `@sanity/ui` 5 types `title` and `description` as strings, but renders them as children, so a
 * node (`<Translate>`, `<Text>`) shows. Its screen reader text and the label of the close button
 * stringify them, so a node there reads as `[object Object]` until the Toast takes nodes.
 */
function toToasterParams(
  {closable, description, duration, id, onClose, status, title}: ToastParams,
  scheme: 'light' | 'dark',
): ToasterParams & {title: string} {
  // Only the known params go on: `@sanity/ui` 5 spreads any other onto the toast's DOM element,
  // and callers pass extras (`useConditionalToast` passes `enabled` and `delay`)
  return {
    ...(closable !== undefined && {closable}),
    ...(duration !== undefined && {duration}),
    ...(id !== undefined && {id}),
    ...(onClose !== undefined && {onClose}),
    title: inV4Theme(title, scheme) as string,
    description: inV4Theme(description, scheme) as string | undefined,
    tone: status ? TONES[status] : undefined,
  }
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
