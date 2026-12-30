import {type CurrentUser} from '@sanity/types'

import {resolveConditionalProperty} from '../../form/store/conditional-property/resolveConditionalProperty'
import {type CapabilityInputField} from '../types'

/** @internal */
export interface InputFormContext {
  values: Record<string, unknown>
  currentUser: CurrentUser | null
}

/** @internal */
export const isFieldSetTo = (
  property: 'hidden' | 'readOnly',
  field: CapabilityInputField,
  {values, currentUser}: InputFormContext,
): boolean =>
  resolveConditionalProperty(field[property], {
    document: values,
    parent: values,
    value: values[field.name],
    currentUser,
    path: [field.name],
  })

/**
 * What the user filled in: the fields they can see and change. Validation refuses a value for a
 * read-only field, and fills in the initial values of everything that is left out.
 *
 * @internal
 */
export const collectInput = (
  fields: readonly CapabilityInputField[],
  context: InputFormContext,
): Record<string, unknown> =>
  Object.fromEntries(
    fields
      .filter(({name}) => context.values[name] !== undefined)
      .filter((field) => !isFieldSetTo('hidden', field, context))
      .filter((field) => !isFieldSetTo('readOnly', field, context))
      .map(({name}) => [name, context.values[name]]),
  )
