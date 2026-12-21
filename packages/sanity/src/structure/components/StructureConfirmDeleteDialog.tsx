import {ConfirmDeleteDialog} from '../../document-editor/actions/confirmDeleteDialog'
import {type ConfirmDeleteDialogProps} from '../../document-editor/actions/confirmDeleteDialog/ConfirmDeleteDialog'
import {PaneItemPreview} from './paneItem/PaneItemPreview'

export type {ConfirmDeleteDialogProps}

/**
 * The editor's delete dialog with Structure's document preview. It can render outside a document
 * pane, where the editor has no host to read the preview from.
 *
 * @internal
 */
export function StructureConfirmDeleteDialog(props: ConfirmDeleteDialogProps) {
  return <ConfirmDeleteDialog {...props} DocumentPreview={PaneItemPreview} />
}
