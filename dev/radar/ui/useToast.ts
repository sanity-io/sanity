import {useLayoutEffect, useMemo, useRef} from 'react'
import {type ToastContextValue, useToast as useToaster} from 'ui5'

/**
 * `useToast` of `@sanity/ui` 5 with a `push` that keeps its identity: the one of the Toaster is a
 * new function on every change of its toasts, which would re-run every effect that lists it.
 */
export function useToast(): ToastContextValue {
  const {push} = useToaster()
  const pushRef = useRef(push)
  useLayoutEffect(() => {
    pushRef.current = push
  })
  return useMemo(() => ({push: (params) => pushRef.current(params)}), [])
}
