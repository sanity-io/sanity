import {type ComponentType, type PropsWithChildren} from 'react'

import {ToastProvider} from '../../kit'

/**
 * Adds the kit's `ToastProvider` to a test provider that only mounts v4's, until the shared test
 * provider mounts the kit's own.
 */
export function withKitToasts(Provider: ComponentType<PropsWithChildren>) {
  return function KitToastsProvider({children}: PropsWithChildren) {
    return (
      <Provider>
        <ToastProvider>{children}</ToastProvider>
      </Provider>
    )
  }
}
