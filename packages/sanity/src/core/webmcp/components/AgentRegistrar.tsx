import {useEffect} from 'react'

import {agentToolFactories} from '../tools'
import {type AgentToolHost, type WebMcpRuntime} from '../types'

interface AgentRegistrarProps {
  host: AgentToolHost
  runtime: WebMcpRuntime
}

/** @internal */
export const AgentRegistrar = ({host, runtime}: AgentRegistrarProps) => {
  useEffect(() => {
    const controller = new AbortController()
    const {signal} = controller
    const tools = agentToolFactories.flatMap((createTool) => createTool(runtime) ?? [])

    for (const tool of tools) {
      host.register(tool, {signal}).catch((error: unknown) => {
        if (!signal.aborted) {
          console.error(`Could not register the WebMCP tool "${tool.name}"`, error)
        }
      })
    }
    return () => controller.abort()
  }, [host, runtime])

  return null
}
