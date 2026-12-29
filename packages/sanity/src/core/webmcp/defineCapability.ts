import {
  type Capability,
  type CapabilityDefinition,
  type CapabilityInputField,
  type CapabilityTarget,
} from './types'

const NAME_PATTERN = /^[a-z][a-z0-9_]{0,63}$/
const RESERVED_NAME_PREFIX = 'studio_'
/** The agent tool of a document capability adds these next to the capability's own fields. */
const RESERVED_FIELD_NAMES = new Set(['documentId', 'version'])

/**
 * Defines something the Studio can do, once, for the UI and for browser agents. Add it to
 * `capabilities` in the workspace config or in a plugin.
 *
 * Input fields are written with `defineField`. Their names and types are inferred in `check` and
 * `run`. The supported types are `string`, `text`, `number`, `boolean`, `date`, `datetime` and
 * `url`.
 *
 * @example
 * ```ts
 * import {defineCapability, defineField} from 'sanity'
 *
 * export const requestReview = defineCapability({
 *   name: 'request_review',
 *   title: 'Request review',
 *   description: 'Assigns a reviewer to a draft article.',
 *   target: 'document',
 *   documentTypes: ['article'],
 *   effect: 'modifies',
 *   input: [
 *     defineField({name: 'reviewer', type: 'string', validation: (rule) => rule.required()}),
 *   ],
 *   run: async ({input, document}) => {
 *     const {revision} = await document.edit([{set: {reviewer: input.reviewer}}])
 *     return {revision}
 *   },
 * })
 * ```
 *
 * @beta
 */
export const defineCapability = <
  const TFields extends readonly CapabilityInputField[] = readonly [],
  TTarget extends CapabilityTarget = CapabilityTarget,
  TResult = unknown,
>(
  definition: CapabilityDefinition<TFields, TTarget, TResult>,
): Capability<TFields, TTarget, TResult> => {
  const {name, target, effect = 'consequential'} = definition
  const input = definition.input ?? ([] as readonly CapabilityInputField[] as TFields)

  if (!NAME_PATTERN.test(name)) {
    throw new Error(
      `Invalid capability name "${name}": use at most 64 lowercase letters, digits and underscores, starting with a letter`,
    )
  }
  if (name.startsWith(RESERVED_NAME_PREFIX)) {
    throw new Error(
      `Invalid capability name "${name}": the prefix "${RESERVED_NAME_PREFIX}" is reserved for built-in tools`,
    )
  }

  const reservedField = input.find((field) => RESERVED_FIELD_NAMES.has(field.name))
  if (target === 'document' && reservedField) {
    throw new Error(
      `Invalid input field "${reservedField.name}" in capability "${name}": the name is reserved for the target document`,
    )
  }

  return {...definition, effect, input}
}
