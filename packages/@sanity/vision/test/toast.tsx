import {type ReactNode, useLayoutEffect, useMemo, useRef} from 'react'
import {ToastContext, type ToastContextValue} from 'sanity/_singletons'
import {Toaster, useToast as useToaster} from 'ui5'

const TONES = {
  error: 'critical',
  warning: 'caution',
  success: 'positive',
  info: 'neutral',
} as const

function ToastBridge({children}: {children: ReactNode}) {
  const toaster = useToaster()
  const push = useRef(toaster.push)
  useLayoutEffect(() => {
    push.current = toaster.push
  })
  const value = useMemo<ToastContextValue>(
    () => ({
      push: ({closable, description, duration, id, onClose, status, title}) =>
        push.current({
          closable,
          description: typeof description === 'string' ? description : undefined,
          duration,
          id,
          onClose,
          title: typeof title === 'string' ? title : '',
          tone: status ? TONES[status] : undefined,
        }),
    }),
    [],
  )
  return <ToastContext value={value}>{children}</ToastContext>
}

/**
 * The studio's toast context on `@sanity/ui` 5's `Toaster`, as the studio's own provider sets it
 * up, so a `useToast().push` in a component under test renders a toast
 */
export function TestToastProvider({children}: {children: ReactNode}) {
  return (
    <Toaster>
      <ToastBridge>{children}</ToastBridge>
    </Toaster>
  )
}
