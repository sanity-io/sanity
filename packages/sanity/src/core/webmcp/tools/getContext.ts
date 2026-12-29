import {type AgentToolFactory} from '../types'

/** @internal */
export const createGetContextTool: AgentToolFactory = ({getStudioState}) => ({
  name: 'studio_get_context',
  title: 'Get Studio context',
  description: 'Returns the Sanity Studio workspace the user has open. Call it first.',
  inputSchema: {type: 'object', properties: {}},
  effect: 'none',
  execute: () => {
    const {name, title, basePath, projectId, dataset} = getStudioState().workspace
    return {workspace: {name, title, basePath, projectId, dataset}}
  },
})
