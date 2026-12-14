import {use} from 'react'
import {ToastContext, type ToastContextValue} from 'sanity/_singletons'

/**
 * Pushes toasts through the studio's `ToastProvider`. A `push` call takes `status`, `title`,
 * `description` and the like, and the returned `push` keeps its identity across renders.
 */
export function useToast(): ToastContextValue {
  const value = use(ToastContext)
  if (!value) throw new Error('useToast(): missing context value')
  return value
}
