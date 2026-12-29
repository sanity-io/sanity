import {type AgentToolInputSchema, type CapabilityInputField} from '../types'
import {type CompiledInputField, compileInputFields, isEmptyValue} from './compileInputFields'
import {describeOptions} from './describeOptions'

type JsonSchema = Record<string, unknown>

const strictest = (pick: (...values: number[]) => number) => (a: unknown, b: unknown) =>
  pick(Number(a), Number(b))

const MERGE_KEYWORD: Record<string, (a: unknown, b: unknown) => unknown> = {
  type: (_base, narrowed) => narrowed,
  minLength: strictest(Math.max),
  minimum: strictest(Math.max),
  exclusiveMinimum: strictest(Math.max),
  maxLength: strictest(Math.min),
  maximum: strictest(Math.min),
  exclusiveMaximum: strictest(Math.min),
}

/** Every constraint has to hold, so one that cannot be merged goes into `allOf`. */
const addKeywords = (schema: JsonSchema, keywords: JsonSchema): JsonSchema =>
  Object.entries(keywords).reduce<JsonSchema>((result, [keyword, value]) => {
    if (!Object.hasOwn(result, keyword)) return {...result, [keyword]: value}
    const merge = MERGE_KEYWORD[keyword]
    if (merge) return {...result, [keyword]: merge(result[keyword], value)}
    const allOf = Array.isArray(result.allOf) ? result.allOf : []
    return {...result, allOf: [...allOf, {[keyword]: value}]}
  }, schema)

const toSentence = (text: string): string => (/[.!?]$/.test(text) ? text : `${text}.`)

const describeField = ({
  definition,
  constraints,
  isConditional,
  isRequired,
}: CompiledInputField): string => {
  const {description, deprecated, initialValue, readOnly} = definition
  const rules = constraints
    .filter(({isEnforced, keywords}) => isEnforced && !keywords)
    .map(({text}) => text)
  const recommendations = constraints.filter(({isEnforced}) => !isEnforced).map(({text}) => text)
  const hasComputedDefault = typeof initialValue === 'function'

  return [
    typeof description === 'string' ? description.trim() : '',
    describeOptions(definition, {isEnumListed: !isConditional}),
    rules.length > 0 ? `Rules: ${rules.join('; ')}` : '',
    isConditional ? 'Rules depend on the situation and are checked during the call' : '',
    recommendations.length > 0 ? `Recommended: ${recommendations.join('; ')}` : '',
    hasComputedDefault ? 'The default is worked out during the call' : '',
    hasComputedDefault && isRequired ? 'Required if that gives no value' : '',
    typeof readOnly === 'function' ? 'Read-only in some situations' : '',
    deprecated ? `Deprecated: ${deprecated.reason}` : '',
  ]
    .filter(Boolean)
    .map(toSentence)
    .join(' ')
}

const createProperty = (field: CompiledInputField): JsonSchema => {
  const {definition, kind, constraints} = field
  const {title, initialValue, readOnly, deprecated} = definition
  const description = describeField(field)
  const annotations: JsonSchema = {
    ...(title ? {title} : {}),
    ...(description ? {description} : {}),
    ...(typeof initialValue === 'function' || isEmptyValue(initialValue)
      ? {}
      : {default: initialValue}),
    ...(readOnly === true ? {readOnly: true} : {}),
    ...(deprecated ? {deprecated: true} : {}),
  }

  return constraints
    .filter(({isEnforced}) => isEnforced)
    .reduce((schema, {keywords = {}}) => addKeywords(schema, keywords), {
      ...kind.schema,
      ...annotations,
    })
}

/**
 * Converts input fields to JSON Schema. `validateInput` enforces everything the schema claims.
 * A rule that JSON Schema cannot express exactly is described in words instead.
 *
 * Throws when a field is not valid, such as when its type is not supported.
 *
 * @internal
 */
export const createInputSchema = (
  fields: readonly CapabilityInputField[],
): AgentToolInputSchema => {
  const compiled = [...compileInputFields(fields).fields.values()]
  const required = compiled
    .filter(({isRequired, definition}) => isRequired && isEmptyValue(definition.initialValue))
    .map(({name}) => name)

  return {
    type: 'object',
    properties: Object.fromEntries(compiled.map((field) => [field.name, createProperty(field)])),
    ...(required.length > 0 ? {required} : {}),
    additionalProperties: false,
  }
}
