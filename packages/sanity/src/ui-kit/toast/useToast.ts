import {use} from 'react'
import {ToastContext} from 'sanity/_singletons'

import {type ToastContextValue} from './types'

/**
 * Returns `push()`, which shows a toast.
 *
 * @public
 */
export function useToast(): ToastContextValue {
  const value = use(ToastContext)

  if (!value) throw new Error('useToast(): missing context value')
  if (value.version !== 0) throw new Error('useToast(): the context value is not compatible')

  return value
}
