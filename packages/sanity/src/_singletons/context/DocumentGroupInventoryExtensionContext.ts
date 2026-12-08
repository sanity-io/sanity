import {createContext} from 'react'

import type {ResolveDocumentGroupInventoryExtension} from '../../core/documentGroupInventory/extension'

/**
 * The host's function that extends the version inventory (see `DocumentGroupInventoryExtension`).
 * `null`, the default, leaves the inventory as it ships.
 *
 * @internal
 */
export const DocumentGroupInventoryExtensionContext =
  createContext<ResolveDocumentGroupInventoryExtension | null>(null)

/**
 * Whether the rows of the inventory being drawn show their status badges. Set by the inventory from
 * its extension, read by each row, so the flag does not travel through every component between.
 *
 * @internal
 */
export const InventoryStatusBadgesContext = createContext(false)
