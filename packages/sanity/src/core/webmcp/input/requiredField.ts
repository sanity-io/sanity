import {type CapabilityInputField, type RequiredInputField} from '../types'

/**
 * Makes an input field of a capability required, in its rules and in the types: `run` gets a value
 * that is never `undefined`. With `rule.required()` alone, the value is required but the type of the
 * property stays optional.
 *
 * @example
 * ```ts
 * input: [requiredField(defineField({name: 'reviewer', type: 'string'}))]
 * ```
 *
 * @beta
 */
export const requiredField = <const TField extends CapabilityInputField>(
  field: TField,
): RequiredInputField<TField> => ({...field, required: true})
