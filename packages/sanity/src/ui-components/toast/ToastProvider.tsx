import {type ReactNode, useLayoutEffect, useMemo, useRef} from 'react'
import {ToastContext, type ToastContextValue, type ToastParams} from 'sanity/_singletons'
import {Toaster, type ToastParams as ToasterParams, useToast as useToaster} from 'ui5'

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
function toToasterParams({
  description,
  status,
  title,
  ...rest
}: ToastParams): ToasterParams & {title: string} {
  return {
    ...rest,
    title: title as string,
    description: description as string | undefined,
    tone: status ? TONES[status] : undefined,
  }
}

function ToastBridge({children}: {children: ReactNode}) {
  const toaster = useToaster()
  // The `push` of `@sanity/ui` 5 is a new function on every render of the Toaster, which is every
  // change of its toasts. Studio code puts `push` in dependency arrays, so hand out one that
  // calls the latest.
  const pushRef = useRef(toaster.push)
  useLayoutEffect(() => {
    pushRef.current = toaster.push
  })
  const value = useMemo<ToastContextValue>(
    () => ({push: (params) => pushRef.current(toToasterParams(params))}),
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
