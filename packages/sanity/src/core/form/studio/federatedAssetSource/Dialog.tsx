import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Dialog} from '../../../../ui-kit'
import {appDialog, fullSurfaceAppDialog} from './Dialog.css'

export function AppDialog(props: ComponentProps<typeof Dialog>) {
  const {className, ...rest} = props

  return <Dialog {...rest} className={clsx(appDialog, className)} />
}

/**
 * Full-surface variant for the federated view dialogs: the dialog fills the studio surface instead
 * of stopping at the `width` prop's container scale.
 */
export function FullSurfaceAppDialog(props: ComponentProps<typeof Dialog>) {
  const {className, ...rest} = props

  return <Dialog {...rest} className={clsx(appDialog, fullSurfaceAppDialog, className)} />
}
