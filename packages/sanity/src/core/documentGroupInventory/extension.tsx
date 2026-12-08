import {type ComponentType, type ReactNode, useContext} from 'react'
import {DocumentGroupInventoryExtensionContext} from 'sanity/_singletons'

import {type VersionInfoDocumentStub} from '../releases/store/types'

/**
 * What the host is told about the inventory it may extend.
 *
 * @internal
 */
export interface DocumentGroupInventoryExtensionArgs {
  /** Any id in the document group, as the inventory was given it. */
  documentId: string
  documentType: string
  /**
   * `manage` for the full inventory in the document inspector, `readOnly` for the selection-only
   * picker in Compare versions.
   */
  mode: 'manage' | 'readOnly'
}

/**
 * The props of a panel that replaces the inventory.
 *
 * @internal
 */
export interface DocumentGroupInventoryPanelProps extends DocumentGroupInventoryExtensionArgs {
  /** The id of the version marked as viewed, or `null` when it is not known yet. */
  selectedId: string | null
  /** Opens a version, the way a click on a stock row does. */
  onSelect: (document: VersionInfoDocumentStub) => void
  /** The inventory as it ships, for a panel that wraps it or shows it beside its own. */
  defaultPanel: ReactNode
}

/**
 * An extension of the version inventory, for trying other designs of it on the real Studio. Every
 * part is optional, and with no host the inventory is unchanged.
 *
 * @internal
 */
export interface DocumentGroupInventoryExtension {
  /**
   * Replaces the whole inventory, its header and its list, wherever it is drawn. The panel gets the
   * stock inventory as `defaultPanel`.
   */
  panel?: ComponentType<DocumentGroupInventoryPanelProps>
  /**
   * Shows the Editing and Served badges on the rows. They are built and off for the open beta,
   * until the decision on status labels.
   */
  statusBadges?: boolean
}

/**
 * Returns the extension for one inventory, or `undefined` to leave it as it ships. It is called on
 * every render of the inventory, so it reads the host's state and does not call hooks.
 *
 * @internal
 */
export type ResolveDocumentGroupInventoryExtension = (
  args: DocumentGroupInventoryExtensionArgs,
) => DocumentGroupInventoryExtension | undefined

/**
 * Provide a function that extends the version inventory.
 *
 * @internal
 */
export const DocumentGroupInventoryExtensionProvider =
  DocumentGroupInventoryExtensionContext.Provider

/** @internal */
export function useDocumentGroupInventoryExtension(
  args: DocumentGroupInventoryExtensionArgs,
): DocumentGroupInventoryExtension | undefined {
  const resolve = useContext(DocumentGroupInventoryExtensionContext)
  return resolve?.(args)
}
