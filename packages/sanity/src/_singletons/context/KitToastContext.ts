import {createContext} from 'react'

import type {ToastContextValue} from '../../ui-kit/toast/types'

/**
 * The context of the Studio UI kit's `ToastProvider`, read by `useToast()`.
 * @internal
 */
export const KitToastContext = createContext<ToastContextValue | null>(null)
