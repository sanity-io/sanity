import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ReactNode} from 'react'

import {Dialog} from '../../../../ui-components/dialog/Dialog'

const styles = stylex.create({
  // The dialog keeps 1.5rem from the edges of the viewport and takes the height that leaves
  appHeight: {
    height: 'calc(100dvh - 3rem)',
    maxHeight: 'calc(100dvh - 3rem)',
  },
  // Fills the studio surface: the view mounts the whole Media Library app (folder nav, grid,
  // detail sidebar), so the dialog is as wide as the viewport allows, up to a sane maximum on
  // ultrawide monitors, instead of stopping at the `width` prop's container scale.
  fullSurface: {
    maxWidth: 'min(2560px, calc(100vw - 3rem))',
    width: '100%',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
  },
  main: {
    flex: 1,
    minHeight: 0,
    position: 'relative',
  },
})

type AppDialogProps = Omit<ComponentProps<typeof Dialog>, 'footer' | 'padding' | 'bodyHeight'> & {
  /** Rendered below the body, outside its scroll. */
  'footer'?: ReactNode
  /** The dialog is only rendered while it is open. */
  'open'?: boolean
  'data-testid'?: string
}

/**
 * A dialog that is as tall as the viewport, for an app in an iframe or a mounted view. The body
 * is a positioned area for the app to fill, with the footer under it.
 */
export function AppDialog(props: AppDialogProps & {fullSurface?: boolean}) {
  const {children, className, footer, fullSurface, open = true, ...rest} = props
  const sx = stylex.props(styles.appHeight, fullSurface && styles.fullSurface)

  if (!open) {
    return null
  }

  return (
    <Dialog
      {...rest}
      bodyHeight="100dvh"
      className={[className, sx.className].filter(Boolean).join(' ')}
      padding={false}
    >
      <div {...stylex.props(styles.content)}>
        <div {...stylex.props(styles.main)}>{children}</div>
        {footer}
      </div>
    </Dialog>
  )
}

/**
 * Full-surface variant for the federated view dialogs: the view mounts the whole Media Library app
 * (folder nav, grid, detail sidebar), so the dialog fills the studio surface instead of stopping at
 * the `width` prop's container scale.
 */
export function FullSurfaceAppDialog(props: AppDialogProps) {
  return <AppDialog {...props} fullSurface />
}
