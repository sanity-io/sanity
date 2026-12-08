import {createContext} from 'react'

import type {ResolveDocumentPaneSlots} from '../../structure/panes/document/documentPanel/DocumentPaneSlots'

/**
 * The host's function that fills the document pane's slots. The default fills none, so the pane is
 * unchanged.
 *
 * @internal
 */
export const DocumentPaneSlotsContext = createContext<ResolveDocumentPaneSlots>(() => undefined)
