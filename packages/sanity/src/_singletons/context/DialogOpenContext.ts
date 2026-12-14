import {createContext} from 'react'

/**
 * Whether the studio `Dialog` around a component has opened, or `null` outside any dialog.
 *
 * @internal
 */
export interface DialogOpenStore {
  subscribe: (onChange: () => void) => () => void
  getSnapshot: () => boolean
}

/**
 * The open state of the studio `Dialog` around a component. A dialog below one that has not opened
 * yet waits, so a dialog nested in another always enters the top layer after it, and stays above.
 *
 * @internal
 */
export const DialogOpenContext = createContext<DialogOpenStore | null>(null)
