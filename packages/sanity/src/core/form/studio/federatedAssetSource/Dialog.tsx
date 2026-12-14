import * as stylex from '@stylexjs/stylex'

import {Dialog, type DialogProps} from '../../../../kit'

const styles = stylex.create({
  app: {
    height: 'calc(100dvh - 3rem)',
    maxHeight: 'calc(100dvh - 3rem)',
    maxWidth: 'calc(100vw - 3rem)',
  },
  fullSurface: {
    maxWidth: 2560,
    width: 'calc(100vw - 3rem)',
  },
})

export function AppDialog(props: DialogProps) {
  const {xstyle, ...rest} = props
  return <Dialog {...rest} xstyle={[styles.app, xstyle]} />
}

/**
 * Full-surface variant for the federated view dialogs: the view mounts the
 * whole Media Library app (folder nav, grid, detail sidebar), so the dialog
 * fills the studio surface — the 1.5rem margin around it is the only gap —
 * instead of stopping at the `width` prop's container scale (which caps at
 * 1920px and reads as a centered box on wider displays). The explicit
 * max-width keeps it sane on ultrawide monitors.
 */
export function FullSurfaceAppDialog(props: DialogProps) {
  const {xstyle, ...rest} = props
  return <AppDialog {...rest} xstyle={[styles.fullSurface, xstyle]} />
}
