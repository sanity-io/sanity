import {
  Dialog,
  type DialogProps,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

/**
 * The studio's dialog. It hands focus back to what had it when it opened, as the native
 * `<dialog>` does: the button or menu that opened it, or the editor a shortcut was pressed in.
 */
export function VisionDialog(props: DialogProps) {
  return <Dialog {...props} />
}
