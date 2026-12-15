import {createContext} from 'react'

/**
 * The value `DialogProvider` of the Studio UI kit provides.
 *
 * @internal
 */
export interface DialogContextValue {
  version: 0.0
  position?: 'fixed' | 'absolute' | ('fixed' | 'absolute')[]
  zOffset?: number | number[]
}

/**
 * Context of the Studio UI kit's `DialogProvider`: the defaults of every `Dialog` below it.
 *
 * @internal
 */
export const KitDialogContext = createContext<DialogContextValue>({version: 0})
