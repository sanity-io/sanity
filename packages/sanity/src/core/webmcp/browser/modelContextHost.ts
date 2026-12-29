import {isRecord} from '../../util/isRecord'
import {type AgentToolHost} from '../types'
import {createExecuteCallback} from './createExecuteCallback'

/**
 * `document.modelContext`, the API as Chrome ships it.
 *
 * @internal
 */
export const createModelContextHost = (): AgentToolHost | null => {
  const modelContext: unknown = Reflect.get(document, 'modelContext')
  if (!isRecord(modelContext)) return null

  const {registerTool} = modelContext
  if (typeof registerTool !== 'function') return null

  return {
    register: async (tool, {signal}) => {
      const {name, title, description, inputSchema, effect = 'consequential'} = tool
      await registerTool.call(
        modelContext,
        {
          name,
          title,
          description,
          inputSchema,
          annotations: {
            readOnlyHint: effect === 'none',
            consequentialHint: effect === 'consequential',
            untrustedContentHint: Boolean(tool.isOutputUntrusted),
          },
          execute: createExecuteCallback(tool),
        },
        {signal},
      )
    },
  }
}
