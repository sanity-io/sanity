import {type DocumentActionDescription} from 'sanity'

/** @internal */
export interface ActionBridgeProps {
  documentId: string
  documentType: string
  /** The resolved actions of the open document. */
  actions: DocumentActionDescription[]
}

/**
 * Offers the document actions of the open document to browser agents. Offers none yet.
 *
 * @internal
 */
export const ActionBridge = (_props: ActionBridgeProps) => null
