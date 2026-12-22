import {createLazyComponent} from '../core/components/lazy/createLazyComponent'
import {type ConfirmDeleteDialogProps} from '../document-editor/actions/confirmDeleteDialog/ConfirmDeleteDialog'
import {type DocumentPaneProviderProps} from './panes/document/types'
import {type BaseStructureToolPaneProps} from './panes/types'

// Code-split facades for the structure components that the internals `structure` entry exports and
// that render a document's form. The implementations load from `./publicComponents.lazy` on first render.

/** @internal */
export const ConfirmDeleteDialog = createLazyComponent<ConfirmDeleteDialogProps>(() =>
  import('./publicComponents.lazy').then((module) => ({default: module.ConfirmDeleteDialog})),
)

/** @internal */
export const DocumentPane = createLazyComponent<DocumentPaneProviderProps>(() =>
  import('./publicComponents.lazy').then((module) => ({default: module.DocumentPane})),
)

/** @internal */
export const DocumentListPane = createLazyComponent<BaseStructureToolPaneProps<'documentList'>>(
  () => import('./publicComponents.lazy').then((module) => ({default: module.DocumentListPane})),
)

/** @internal */
export const DocumentPaneProvider = createLazyComponent<DocumentPaneProviderProps>(() =>
  import('./publicComponents.lazy').then((module) => ({default: module.DocumentPaneProvider})),
)
