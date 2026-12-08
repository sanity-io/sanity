import {createContext} from 'react'

import type {
  DocumentListArrange,
  DocumentListItemOverride,
} from '../../structure/components/paneItem/DocumentListItemOverride'

/**
 * A host's components for a document list row's status area and hover content. `null` leaves
 * every row as Studio draws it.
 *
 * @internal
 */
export const DocumentListItemOverrideContext = createContext<DocumentListItemOverride | null>(null)

/**
 * A host function that may reorder a document list and add section rows. `null` leaves the list as
 * the query returns it.
 *
 * @internal
 */
export const DocumentListArrangeContext = createContext<DocumentListArrange | null>(null)
