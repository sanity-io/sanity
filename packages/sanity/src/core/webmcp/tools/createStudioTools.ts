import {isCapabilityRuntimeReady} from '../runtime/runCapability'
import {type AgentTool, type Capability, type WebMcpRuntime} from '../types'
import {createCapabilityTool} from './createCapabilityTool'
import {agentToolFactories} from './index'

/** One tool that cannot be created must not take the others down. */
const createSafely = (label: string, create: () => AgentTool | null): AgentTool[] => {
  try {
    return [create()].filter((tool) => tool !== null)
  } catch (error) {
    console.warn(`Could not create the WebMCP tool ${label}`, error)
    return []
  }
}

/** Nobody can tell which of two capabilities with one name an agent would run, so it gets neither. */
const withoutNameClashes = (capabilities: readonly Capability[]): Capability[] => {
  const names = capabilities.map(({name}) => name)
  const clashes = new Set(names.filter((name, index) => names.indexOf(name) !== index))
  if (clashes.size > 0) {
    console.error(
      `Browser agents cannot use these capabilities, because others have the same name: ${[...clashes].join(', ')}`,
    )
  }
  return capabilities.filter(({name}) => !clashes.has(name))
}

/**
 * The tools a workspace offers whatever is on screen: the built-in ones, then its capabilities.
 *
 * @internal
 */
export const createStudioTools = (
  runtime: WebMcpRuntime,
  capabilities: readonly Capability[],
): AgentTool[] => {
  const builtInTools = agentToolFactories.flatMap((createTool) =>
    createSafely('built into the Studio', () => createTool(runtime)),
  )
  if (!isCapabilityRuntimeReady) return builtInTools

  const capabilityTools = withoutNameClashes(capabilities).flatMap((capability) =>
    createSafely(`of the capability "${capability.name}"`, () =>
      createCapabilityTool(capability, runtime),
    ),
  )
  return [...builtInTools, ...capabilityTools]
}
