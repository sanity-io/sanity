import {use} from 'react'
import {ToastContext, type ToastContextValue} from 'sanity/_singletons'

/**
 * Pushes toasts through the studio's toaster. Its `push` keeps its identity across renders, so it
 * is safe in dependency arrays.
 */
export function useToast(): ToastContextValue {
  const value = use(ToastContext)
  if (!value) throw new Error('useToast(): missing context value')
  return value
}
