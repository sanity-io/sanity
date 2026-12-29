import {isRecord} from '../../util/isRecord'
import {CapabilityError} from '../errors'
import {type AgentToolInputSchema} from '../types'

const isOfType = (type: unknown, value: unknown): boolean => {
  switch (type) {
    case 'string':
    case 'boolean':
      return typeof value === type
    case 'number':
      return Number.isFinite(value)
    case 'integer':
      return Number.isInteger(value)
    case 'array':
      return Array.isArray(value)
    case 'object':
      return isRecord(value)
    case 'null':
      return value === null
    default:
      return true
  }
}

const getPropertyIssue = (
  name: string,
  property: Record<string, unknown>,
  value: unknown,
): string | null => {
  const {type, enum: options} = property
  const types: unknown[] = Array.isArray(type) ? type : [type]

  if (!types.some((candidate) => isOfType(candidate, value))) {
    return `"${name}" must be of type ${types.join(' or ')}`
  }
  if (Array.isArray(options) && !options.includes(value)) {
    return `"${name}" must be one of ${JSON.stringify(options)}`
  }
  return null
}

/**
 * Checks what a browser passes to a tool against the top level of its schema: required properties,
 * types, enums and unknown properties. Browsers do not check any of it. Nested values and other
 * keywords are left to the tool.
 *
 * @internal
 */
export const validateToolInput = (
  schema: AgentToolInputSchema,
  input: unknown,
): Record<string, unknown> => {
  const values = input ?? {}
  if (!isRecord(values)) throw new CapabilityError('INVALID_INPUT', 'The input must be an object')

  const {properties, required = [], additionalProperties} = schema
  const missing = required
    .filter((name) => !Object.hasOwn(values, name))
    .map((name) => `"${name}" is required`)
  const invalid = Object.entries(values).flatMap(([name, value]) => {
    if (Object.hasOwn(properties, name)) {
      return getPropertyIssue(name, properties[name], value) ?? []
    }
    return additionalProperties === false ? `"${name}" is not a known property` : []
  })

  const issues = [...missing, ...invalid]
  if (issues.length > 0) throw new CapabilityError('INVALID_INPUT', issues.join('. '))

  return values
}
