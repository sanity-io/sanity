import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Dialog} from '../../../../ui-kit'
import {appDialog, fullSurfaceAppDialog} from './Dialog.css'

export function AppDialog(props: ComponentProps<typeof Dialog>) {
  const {className, ...rest} = props
  return <Dialog {...rest} className={clsx(appDialog, className)} />
}

export function FullSurfaceAppDialog(props: ComponentProps<typeof Dialog>) {
  const {className, ...rest} = props
  return <AppDialog {...rest} className={clsx(fullSurfaceAppDialog, className)} />
}
