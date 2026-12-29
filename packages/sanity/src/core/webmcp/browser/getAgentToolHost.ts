import {type AgentToolHost} from '../types'
import {createModelContextHost} from './modelContextHost'
import {createToolManagerHost} from './toolManagerHost'

/**
 * The browser API to register tools with, or `null` in browsers without WebMCP. Never both: they
 * share one list of tools in Chrome, so the second registration of a name would fail.
 *
 * @internal
 */
export const getAgentToolHost = (): AgentToolHost | null => {
  try {
    return createToolManagerHost() ?? createModelContextHost()
  } catch {
    // No DOM, or a polyfill that throws. The Studio calls this while it renders.
    return null
  }
}
