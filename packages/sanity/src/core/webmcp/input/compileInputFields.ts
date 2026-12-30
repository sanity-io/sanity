import {isObjectSchemaType, type ObjectSchemaType, type Rule, type SchemaType} from '@sanity/types'
import {hasValidationContext, normalizeValidationRules} from '@sanity/validation/_internal'

import {createSchema} from '../../schema/createSchema'
import {type CapabilityInputField} from '../types'
import {FIELD_KINDS, type FieldKind, isFieldKindName} from './fieldKinds'
import {type InputConstraint, readConstraints} from './readConstraints'

const INPUT_TYPE_NAME = 'capabilityInput'

/** @internal */
export interface CompiledInputField {
  name: string
  definition: CapabilityInputField
  kind: FieldKind
  type: SchemaType
  isRequired: boolean
  /** Empty when `isConditional`. */
  constraints: InputConstraint[]
  /** The rules read the validation context, so they are only known during a call. */
  isConditional: boolean
}

/** @internal */
export interface CompiledInput {
  /** `null` without fields, because an object type needs at least one. */
  type: ObjectSchemaType | null
  fields: ReadonlyMap<string, CompiledInputField>
}

/**
 * An empty initial value leaves the field empty, as it does in a Studio form.
 *
 * @internal
 */
export const isEmptyValue = (value: unknown): boolean =>
  value === undefined || value === null || value === ''

/** A rule of its own, because `.warning()` on the field's rules would apply to `required` as well. */
const toSchemaField = ({required, ...field}: CapabilityInputField) => {
  if (!required) return field
  const requireValue = (rule: Rule) => rule.reset().required()
  return {...field, validation: [field.validation, requireValue].flat()}
}

const compileType = (fields: readonly CapabilityInputField[]): ObjectSchemaType => {
  const schema = createSchema({
    name: INPUT_TYPE_NAME,
    types: [{type: 'object', name: INPUT_TYPE_NAME, fields: fields.map(toSchemaField)}],
  })
  const errors = (schema._validation ?? [])
    .flatMap((group) => group.problems)
    .filter((problem) => problem.severity === 'error')
  if (errors.length > 0) {
    throw new Error(`Invalid input fields: ${errors.map((error) => error.message).join(' ')}`)
  }

  const type = schema.get(INPUT_TYPE_NAME)
  if (!type || !isObjectSchemaType(type)) throw new Error('The input fields could not be compiled')
  return type
}

const compileField = (definition: CapabilityInputField, type: SchemaType): CompiledInputField => {
  const {name, type: kindName, initialValue} = definition
  const kind = FIELD_KINDS[kindName]
  if (
    typeof initialValue !== 'function' &&
    !isEmptyValue(initialValue) &&
    !kind.isValid(initialValue)
  ) {
    throw new Error(`Invalid initial value for input field "${name}": it must be ${kind.label}`)
  }

  const isConditional = hasValidationContext(type.validation)
  const rules = isConditional ? [] : normalizeValidationRules(type)
  const constraints = readConstraints(kindName, rules)
  return {
    name,
    definition,
    kind,
    type,
    isRequired:
      definition.required ||
      // oxlint-disable-next-line typescript/no-deprecated -- a rule has no public way to read its level
      rules.some((rule) => rule.isRequired() && (rule._level ?? 'error') === 'error'),
    constraints,
    isConditional,
  }
}

/**
 * Compiles input fields with the Studio's own schema compiler. Throws when a field is not valid.
 *
 * @internal
 */
export const compileInputFields = (fields: readonly CapabilityInputField[]): CompiledInput => {
  // Config written in JavaScript is not covered by the type of `fields`.
  const unsupported = fields.find((field) => !isFieldKindName(field.type))
  if (unsupported) {
    throw new Error(
      `Unsupported type "${unsupported.type}" for input field "${unsupported.name}": use ${Object.keys(FIELD_KINDS).join(', ')}`,
    )
  }
  if (fields.length === 0) return {type: null, fields: new Map()}

  const type = compileType(fields)
  const types = new Map(type.fields.map((field) => [field.name, field.type]))
  return {
    type,
    fields: new Map(
      fields.flatMap((definition) => {
        const fieldType = types.get(definition.name)
        return fieldType ? [[definition.name, compileField(definition, fieldType)] as const] : []
      }),
    ),
  }
}
