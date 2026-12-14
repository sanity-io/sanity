import {use} from 'react'
import {ToastContext, type ToastContextValue, type ToastParams} from 'sanity/_singletons'

export type {ToastContextValue, ToastParams}

/**
 * Pushes toasts through the `ToastProvider` above. A `push` call has the shape of the
 * `@sanity/ui` 4 hook it replaces, and the returned `push` keeps its identity across renders.
 *
 * @internal
 */
export function useToast(): ToastContextValue {
  const value = use(ToastContext)
  if (!value) throw new Error('useToast(): missing context value')
  return value
}
