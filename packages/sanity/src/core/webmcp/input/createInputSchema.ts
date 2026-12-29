import {createNotImplementedError} from '../errors'
import {type AgentToolInputSchema, type CapabilityInputField} from '../types'

/**
 * Converts input fields to JSON Schema. Not implemented yet.
 *
 * @internal
 */
export const createInputSchema = (
  _fields: readonly CapabilityInputField[],
): AgentToolInputSchema => {
  throw createNotImplementedError('Describing the input of a capability')
}
