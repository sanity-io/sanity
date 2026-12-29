import {createNotImplementedError} from '../errors'
import {
  type CapabilityAvailability,
  type CapabilityDocumentSnapshot,
  type CapabilityPatch,
  type WebMcpRuntime,
} from '../types'

/** @internal */
export interface EditGuardOptions {
  runtime: Pick<WebMcpRuntime, 'getStudioState' | 'documentStore' | 'grantsStore'>
  document: CapabilityDocumentSnapshot
  patches: CapabilityPatch[]
}

/**
 * Applies the form's rules to an edit: permissions, version state and read-only fields. Not
 * implemented yet, so it allows no edit.
 *
 * @internal
 */
export const checkEdit = async (_options: EditGuardOptions): Promise<CapabilityAvailability> => {
  const {code, message} = createNotImplementedError('Editing a document')
  return {available: false, code, message}
}
