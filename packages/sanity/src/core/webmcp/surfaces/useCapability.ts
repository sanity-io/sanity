import {createNotImplementedError} from '../errors'
import {
  type Capability,
  type CapabilityDocumentTarget,
  type CapabilityInputField,
  type CapabilityTarget,
  type UseCapabilityResult,
} from '../types'

/**
 * Runs a capability from a component, with the same checks and confirmation as everywhere else.
 * Pass the document when the capability targets one.
 *
 * Not implemented yet: the capability is always unavailable.
 *
 * @beta
 */
export const useCapability = <
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
  TResult,
>(
  capability: Capability<TFields, TTarget, TResult>,
  ..._target: TTarget extends 'document' ? [target: CapabilityDocumentTarget] : []
): UseCapabilityResult<TFields, TResult> => {
  const error = createNotImplementedError(`Running "${capability.name}"`)
  return {
    availability: {available: false, code: error.code, message: error.message},
    isRunning: false,
    run: async () => error.toOutcome(),
  }
}
