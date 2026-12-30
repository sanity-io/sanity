import {
  type Capability,
  type CapabilityDefinition,
  type CapabilityInputField,
  type CapabilityTarget,
} from './types'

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
 * import {defineCapability, defineField, requiredField} from 'sanity'
 *
 * export const requestReview = defineCapability({
 *   name: 'request_review',
 *   title: 'Request review',
 *   description: 'Assigns a reviewer to a draft article.',
 *   target: 'document',
 *   documentTypes: ['article'],
 *   effect: 'modifies',
 *   input: [requiredField(defineField({name: 'reviewer', type: 'string'}))],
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
): Capability<TFields, TTarget, TResult> => ({
  ...definition,
  effect: definition.effect ?? 'consequential',
  input: definition.input ?? ([] as readonly CapabilityInputField[] as TFields),
})
