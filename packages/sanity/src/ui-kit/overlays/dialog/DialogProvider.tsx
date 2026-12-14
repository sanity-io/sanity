import {type ReactNode, useMemo} from 'react'
import {type DialogContextValue, KitDialogContext} from 'sanity/_singletons'

/** @beta */
export type DialogPosition = 'fixed' | 'absolute'

/** @beta */
export interface DialogProviderProps {
  children?: ReactNode
  position?: DialogPosition | DialogPosition[]
  zOffset?: number | number[]
}

/**
 * Sets the `position` and `zOffset` every `Dialog` below it starts from.
 *
 * @beta
 */
export function DialogProvider(props: DialogProviderProps): React.JSX.Element {
  const {children, position, zOffset} = props
  const value = useMemo<DialogContextValue>(
    () => ({version: 0, position, zOffset}),
    [position, zOffset],
  )
  return <KitDialogContext value={value}>{children}</KitDialogContext>
}
