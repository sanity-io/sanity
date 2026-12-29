import {createNotImplementedError} from '../errors'
import {type CapabilityInputField, type InputValidationResult, type WebMcpRuntime} from '../types'

/**
 * Validates input against its fields, including their `validation` rules. Not implemented yet.
 *
 * @internal
 */
export const validateInput = async (
  _runtime: WebMcpRuntime,
  _fields: readonly CapabilityInputField[],
  _input: Record<string, unknown>,
): Promise<InputValidationResult> => {
  throw createNotImplementedError('Validating the input of a capability')
}
