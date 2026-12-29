import {type AgentTool, type Capability, type WebMcpRuntime} from '../types'

/**
 * The tool of a capability, or `null` when the capability has no agent surface. Not implemented
 * yet.
 *
 * @internal
 */
export const createCapabilityTool = (
  _capability: Capability,
  _runtime: WebMcpRuntime,
): AgentTool | null => null
