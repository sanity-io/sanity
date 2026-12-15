import {lazy, type ReactNode, Suspense, useMemo, useState, useSyncExternalStore} from 'react'
import {KitToastContext} from 'sanity/_singletons'

import {type GapProps, type PaddingProps} from '../props'
import {createToastController} from './toastController'
import {type ToastContextValue} from './types'

/**
 * @public
 */
export interface ToastProviderProps extends PaddingProps, Pick<GapProps, 'gap'> {
  children?: ReactNode
  /** The layer offset of the toasts: above the layer the provider is in. */
  zOffset?: number | number[]
}

// Base UI stays out of what loads before sign-in: the renderer is fetched when a toast is first
// pushed
const ToastRenderer = lazy(() => import('./ToastRenderer.lazy'))

const getServerHasPushed = () => false

/**
 * Provides `useToast()` and renders the toasts it is asked to push, stacked in the bottom right
 * corner of the window. The provider is a queue and a context; the toasts themselves are drawn by
 * `ToastRenderer`, which loads when the first toast is pushed.
 *
 * @public
 */
export function ToastProvider(props: ToastProviderProps) {
  const {children, zOffset = 1, ...layout} = props
  const [controller] = useState(createToastController)
  const hasPushed = useSyncExternalStore(
    controller.subscribe,
    controller.hasPushed,
    getServerHasPushed,
  )
  const value = useMemo<ToastContextValue>(
    () => ({version: 0, push: controller.push}),
    [controller],
  )

  return (
    <KitToastContext value={value}>
      {children}
      {hasPushed ? (
        <Suspense fallback={null}>
          <ToastRenderer controller={controller} layout={layout} zOffset={zOffset} />
        </Suspense>
      ) : null}
    </KitToastContext>
  )
}
