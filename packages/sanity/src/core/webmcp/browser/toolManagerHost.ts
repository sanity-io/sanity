import {isRecord} from '../../util/isRecord'
import {type AgentToolHost} from '../types'
import {createExecuteCallback} from './createExecuteCallback'

/** The draft requires an output schema. This one accepts any JSON value. */
const ANY_OUTPUT_SCHEMA = {}

/**
 * `window.toolManager`, the API in the W3C draft of 24 December 2026.
 *
 * @internal
 */
export const createToolManagerHost = (): AgentToolHost | null => {
  const toolManager: unknown = Reflect.get(window, 'toolManager')
  if (!isRecord(toolManager)) return null

  const {registerTool} = toolManager
  if (typeof registerTool !== 'function') return null

  return {
    register: async (tool, {signal}) => {
      const {name, title, description, inputSchema, effect = 'consequential'} = tool
      await registerTool.call(
        toolManager,
        {
          name,
          naturalLanguageProperties: {
            title,
            description,
            inputSchema,
            outputSchema: ANY_OUTPUT_SCHEMA,
            annotations: {
              effectHint: effect,
              outputTrustHint: tool.isOutputUntrusted ? 'untrusted' : 'unknown',
              audienceHint: 'user',
            },
          },
          execute: createExecuteCallback(tool),
        },
        {signal},
      )
    },
  }
}
