import {CapabilityError} from '../errors'
import {createInputSchema} from '../input/createInputSchema'
import {
  type AgentTool,
  type AgentToolInputSchema,
  type Capability,
  type CapabilityOutcome,
  type DocumentServiceTarget,
  type WebMcpRuntime,
} from '../types'

const TARGET_PROPERTIES: AgentToolInputSchema['properties'] = {
  documentId: {type: 'string', description: 'The document to act on'},
  version: {
    type: 'string',
    description: '`drafts`, `published` or a release id. Defaults to what the user has selected',
  },
}

const getInputSchema = ({input, target}: Capability): AgentToolInputSchema => {
  const schema = createInputSchema(input)
  if (target === 'studio') return schema

  return {
    ...schema,
    properties: {...TARGET_PROPERTIES, ...schema.properties},
    required: ['documentId', ...(schema.required ?? [])],
  }
}

const getDescription = ({description, documentTypes}: Capability): string =>
  documentTypes ? `${description} Document types: ${documentTypes.join(', ')}.` : description

const readTarget = ({documentId, version}: Record<string, unknown>): DocumentServiceTarget => {
  if (typeof documentId !== 'string' || documentId === '') {
    throw new CapabilityError('INVALID_INPUT', '"documentId" is required')
  }
  return {documentId, version: typeof version === 'string' ? version : undefined}
}

/**
 * Reports a blocked call the way every other tool reports an error. Other outcomes are results.
 *
 * @internal
 */
export const unwrapOutcome = (
  outcome: CapabilityOutcome,
): Exclude<CapabilityOutcome, {status: 'blocked'}> => {
  if (outcome.status === 'blocked') throw new CapabilityError(outcome.code, outcome.message)
  return outcome
}

/**
 * The tool of a capability, or `null` when the capability has no agent surface.
 *
 * @internal
 */
export const createCapabilityTool = (
  capability: Capability,
  runtime: Pick<WebMcpRuntime, 'runCapability'>,
): AgentTool | null => {
  if (capability.surfaces?.agent === false) return null

  const {name, title, effect, target} = capability
  return {
    name,
    title,
    description: getDescription(capability),
    inputSchema: getInputSchema(capability),
    effect,
    // Its result may hold dataset content, and a capability has no way to say that it does not
    isOutputUntrusted: true,
    execute: async (values, {signal = new AbortController().signal}) => {
      const run = {capability, surface: 'agent', signal} as const
      if (target === 'studio')
        return unwrapOutcome(await runtime.runCapability({...run, input: values}))

      const {documentId: _documentId, version: _version, ...input} = values
      return unwrapOutcome(await runtime.runCapability({...run, input, target: readTarget(values)}))
    },
  }
}
