import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {appDialog, appDialogBody, fullSurfaceAppDialog} from './Dialog.css'

type AppDialogProps = Omit<ComponentProps<typeof Dialog>, 'bodyHeight' | 'padding'>

export function AppDialog(props: AppDialogProps) {
  const {children, className, ...rest} = props

  return (
    <Dialog {...rest} bodyHeight="100%" className={clsx(appDialog, className)} padding={false}>
      <div className={appDialogBody}>{children}</div>
    </Dialog>
  )
}

/**
 * Full-surface variant for the federated view dialogs: the view mounts the
 * whole Media Library app (folder nav, grid, detail sidebar), so the dialog
 * fills the studio surface instead of stopping at the `width` prop's container
 * scale.
 */
export function FullSurfaceAppDialog(props: AppDialogProps) {
  const {className, ...rest} = props

  return <AppDialog {...rest} className={clsx(fullSurfaceAppDialog, className)} />
}
