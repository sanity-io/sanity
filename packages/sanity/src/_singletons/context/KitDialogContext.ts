import {createContext} from 'react'

import type {DialogContextValue} from '../../kit/overlays/Dialog'

/** @internal */
export const KitDialogContext = createContext<DialogContextValue>({version: 0.0})
