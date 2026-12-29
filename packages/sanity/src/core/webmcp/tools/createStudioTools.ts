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

  const capabilityTools = capabilities.flatMap((capability) =>
    createSafely(`of the capability "${capability.name}"`, () =>
      createCapabilityTool(capability, runtime),
    ),
  )
  return [...builtInTools, ...capabilityTools]
}
