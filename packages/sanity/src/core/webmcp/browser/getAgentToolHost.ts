import {type AgentToolHost} from '../types'
import {createModelContextHost} from './modelContextHost'
import {createToolManagerHost} from './toolManagerHost'

/**
 * The browser API to register tools with, or `null` in browsers without WebMCP. Never both, or
 * agents would see every tool twice.
 *
 * @internal
 */
export const getAgentToolHost = (): AgentToolHost | null =>
  createToolManagerHost() ?? createModelContextHost()
