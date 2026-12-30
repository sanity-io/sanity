import {type Capability} from './types'

const NAME_PATTERN = /^[a-z][a-z0-9_]{0,63}$/
const RESERVED_NAME_PREFIX = 'studio_'
/** The agent tool of a document capability adds these next to the capability's own fields. */
const RESERVED_FIELD_NAMES = new Set(['documentId', 'version'])

const findProblem = ({name, target, input, run}: Capability): string | null => {
  if (typeof name !== 'string' || !NAME_PATTERN.test(name)) {
    return 'its name must have at most 64 lowercase letters, digits and underscores, and start with a letter'
  }
  if (name.startsWith(RESERVED_NAME_PREFIX)) {
    return `the prefix "${RESERVED_NAME_PREFIX}" is reserved for built-in tools`
  }
  if (typeof run !== 'function' || !Array.isArray(input)) {
    return 'it was not created with `defineCapability`'
  }

  const reservedField = input.find((field) => RESERVED_FIELD_NAMES.has(field.name))
  if (target === 'document' && reservedField) {
    return `the input field name "${reservedField.name}" is reserved for the target document`
  }
  return null
}

/**
 * The capabilities a workspace can use. One that is not valid is reported and left out, so that a
 * plugin cannot stop the Studio from loading. The same capability listed twice counts once.
 *
 * @internal
 */
export const resolveCapabilities = (capabilities: readonly Capability[]): Capability[] =>
  [...new Set(capabilities)].filter((capability) => {
    const problem = findProblem(capability)
    if (problem) console.error(`The capability "${capability.name}" is left out: ${problem}`)
    return !problem
  })
