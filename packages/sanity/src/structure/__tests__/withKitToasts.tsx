import {type ComponentType, type ReactNode} from 'react'

import {ToastProvider} from '../../kit'

/**
 * Adds the kit's `ToastProvider` to a test provider that only mounts v4's, until the shared test
 * provider mounts the kit's own.
 */
export function withKitToasts(Provider: ComponentType<{children: ReactNode}>) {
  return function KitToastsProvider({children}: {children: ReactNode}) {
    return (
      <Provider>
        <ToastProvider>{children}</ToastProvider>
      </Provider>
    )
  }
}
