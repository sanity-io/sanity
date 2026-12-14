import {createContext} from 'react'

import type {ToastContextValue} from '../../kit/overlays/Toast'

/** @internal */
export const KitToastContext = createContext<ToastContextValue | null>(null)
