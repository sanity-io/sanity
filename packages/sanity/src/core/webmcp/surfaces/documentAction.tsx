import {type DocumentActionComponent} from '../../config/document/actions'
import {type Capability} from '../types'

/**
 * The document actions of the capabilities that apply to a document type. Must return the same
 * component for the same capability every time, or the action remounts. Returns none yet.
 *
 * @internal
 */
export const getCapabilityDocumentActions = (
  _capabilities: readonly Capability[],
  _schemaType: string,
): DocumentActionComponent[] => []
