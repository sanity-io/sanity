import {useEffect, useState} from 'react'

import {useWorkspace} from '../../studio/workspace'
import {createToolRegistrar} from '../browser/createToolRegistrar'
import {getAgentToolHost} from '../browser/getAgentToolHost'
import {createStudioTools} from '../tools/createStudioTools'
import {type Capability, type WebMcpRuntime} from '../types'

interface AgentRegistrarProps {
  runtime: WebMcpRuntime
}

const NO_CAPABILITIES: readonly Capability[] = []

/**
 * Offers the workspace's tools, and those of mounted components, while it is mounted and visible.
 *
 * @internal
 */
export const AgentRegistrar = ({runtime}: AgentRegistrarProps) => {
  const [host] = useState(getAgentToolHost)
  const {beta, capabilities = NO_CAPABILITIES} = useWorkspace()
  const excluded = beta?.webmcp?.exclude

  useEffect(() => {
    if (!host) return undefined

    const registrar = createToolRegistrar(host)
    const studioTools = createStudioTools(runtime, capabilities)
    const subscription = runtime.componentTools.items$.subscribe((componentTools) =>
      registrar.sync(
        [...studioTools, ...componentTools].filter(({name}) => !excluded?.includes(name)),
      ),
    )
    return () => {
      subscription.unsubscribe()
      registrar.dispose()
    }
  }, [host, runtime, capabilities, excluded])

  return null
}
