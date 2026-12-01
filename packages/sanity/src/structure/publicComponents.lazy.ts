// Lazy entry for the structure components that the facades in `./publicLazy` load. They render a
// document's form, so they load only once one is open.
export {ConfirmDeleteDialog} from './components/confirmDeleteDialog'
export {DocumentPane} from './panes/document/DocumentPane'
export {PaneContainer as DocumentListPane} from './panes/documentList/PaneContainer'
export {DocumentPaneProviderWrapper as DocumentPaneProvider} from './panes/document/DocumentPaneProviderWrapper'
