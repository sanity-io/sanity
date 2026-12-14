import {type ReactNode, useLayoutEffect, useMemo, useRef} from 'react'
import {ToastContext, type ToastContextValue, type ToastParams} from 'sanity/_singletons'
import {Toaster, type ToastParams as ToasterParams, useToast as useToaster} from '@sanity/ui'

const TONES = {
  error: 'critical',
  warning: 'caution',
  success: 'positive',
  info: 'neutral',
} as const satisfies Record<NonNullable<ToastParams['status']>, ToasterParams['tone']>

function text(node: ReactNode): string | undefined {
  return typeof node === 'string' ? node : undefined
}

function ToastBridge({children}: {children: ReactNode}) {
  const toaster = useToaster()
  const pushRef = useRef(toaster.push)
  useLayoutEffect(() => {
    pushRef.current = toaster.push
  })
  const value = useMemo<ToastContextValue>(
    () => ({
      push: ({closable, description, duration, id, onClose, status, title}) =>
        pushRef.current({
          ...(closable !== undefined && {closable}),
          ...(duration !== undefined && {duration}),
          ...(id !== undefined && {id}),
          ...(onClose !== undefined && {onClose}),
          title: text(title) ?? '',
          description: text(description),
          tone: status ? TONES[status] : undefined,
        }),
    }),
    [],
  )
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

/**
 * What the studio's `ToastProvider` is to the tool: the `@sanity/ui` 5 `Toaster`, with the toast
 * context the tool pushes to. Toasts show their text in a `Notifications` region, which the
 * toaster repeats in a live region for assistive technology.
 */
export function ToastProvider({children}: {children?: ReactNode}) {
  return (
    <Toaster>
      <ToastBridge>{children}</ToastBridge>
    </Toaster>
  )
}
