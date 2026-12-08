import {type ReactNode, use} from 'react'
import {DocumentPaneSlotsContext} from 'sanity/_singletons'

/**
 * What the document pane tells the host when it asks for its slots.
 *
 * @internal
 */
export interface DocumentPaneSlotsArgs {
  /** The published id of the document group. */
  documentId: string
  documentType: string
}

/**
 * Places in the document pane a host can fill. Every slot is optional; a slot left unset draws what
 * Studio draws today.
 *
 * @internal
 */
export interface DocumentPaneSlots {
  /**
   * Replaces the left of the pane header: the row of version pills, or the document navigation
   * when variants are enabled.
   */
  pills?: ReactNode
  /** Drawn above the pane's own banners. */
  banners?: ReactNode
  /** Leaves out the pane's own "not in this variant" banner, for a host that draws its own. */
  hideVariantBanner?: boolean
  /** Drawn first in the header's right-hand group, after the presence avatars. */
  headerLead?: ReactNode
  /** Drawn in the bottom bar, just before the primary action. */
  footerLead?: ReactNode
  /** Leaves out the pane's own button to the document group inventory, for a host that places its own. */
  hideInventoryButton?: boolean
}

/**
 * Returns the slots for one document pane, or `undefined` to leave the pane as it is. It is called
 * during render, so it must be a plain function of its arguments and of the host's state: it must
 * not call hooks.
 *
 * @internal
 */
export type ResolveDocumentPaneSlots = (
  args: DocumentPaneSlotsArgs,
) => DocumentPaneSlots | undefined

/**
 * Provides the function that fills the document pane's slots. Mount it above the Structure tool,
 * for example in a `studio.components.layout` override. Without it the pane is unchanged.
 *
 * @internal
 */
export const DocumentPaneSlotsProvider = DocumentPaneSlotsContext.Provider

/**
 * The slots the host fills for this pane, if any.
 *
 * @internal
 */
export function useDocumentPaneSlots(args: DocumentPaneSlotsArgs): DocumentPaneSlots | undefined {
  const resolve = use(DocumentPaneSlotsContext)
  return resolve(args)
}
