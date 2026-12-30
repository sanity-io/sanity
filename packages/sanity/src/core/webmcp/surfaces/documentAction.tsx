import {type DocumentActionComponent} from '../../config/document/actions'
import {type Capability} from '../types'
import {useCapabilityDocumentAction} from './useCapabilityDocumentAction'

const documentActions = new WeakMap<Capability, DocumentActionComponent>()

const createDocumentAction = (capability: Capability): DocumentActionComponent => {
  const useCapabilityAction: DocumentActionComponent = (props) =>
    useCapabilityDocumentAction(capability, props)
  return useCapabilityAction
}

/**
 * The document action of a capability, or `null` when it has none. It is the same component every
 * time: a new one would remount the action, and `runCapability` looks for it in the actions that the
 * Studio's config resolved.
 *
 * @internal
 */
export const getCapabilityDocumentAction = (
  capability: Capability,
): DocumentActionComponent | null => {
  if (capability.target !== 'document' || capability.surfaces?.documentAction === false) return null

  const existing = documentActions.get(capability)
  if (existing) return existing

  const documentAction = createDocumentAction(capability)
  documentActions.set(capability, documentAction)
  return documentAction
}

/**
 * The document actions of the capabilities that apply to a document type.
 *
 * @internal
 */
export const getCapabilityDocumentActions = (
  capabilities: readonly Capability[],
  schemaType: string,
): DocumentActionComponent[] =>
  capabilities
    .filter(({documentTypes}) => !documentTypes || documentTypes.includes(schemaType))
    .map(getCapabilityDocumentAction)
    .filter((documentAction) => documentAction !== null)
