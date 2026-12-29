import {type AgentTool} from '../types'

/**
 * Offers a tool to browser agents while the component is visible. For actions that only make sense
 * with the component's own state: use `defineCapability` for everything else.
 *
 * Not implemented yet: it registers nothing.
 *
 * @beta
 */
export const useAgentTool = (_tool: AgentTool): void => {}
