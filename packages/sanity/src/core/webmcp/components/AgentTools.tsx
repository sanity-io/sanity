import {lazy, use, useState} from 'react'
import {WebMcpRuntimeContext} from 'sanity/_singletons'

import {useWorkspace} from '../../studio/workspace'
import {hasAgentToolApi} from '../hasAgentToolApi'
import {WebMcpBoundary} from './WebMcpBoundary'

const AgentRegistrar = lazy(() => import('./AgentRegistrar.lazy'))

/**
 * Offers tools to browser agents. The default Studio layout renders it, so that a provider or layout
 * that shows something else first, such as a policy to accept, also keeps agents out.
 *
 * @internal
 */
export const AgentTools = () => {
  const {beta} = useWorkspace()
  const runtime = use(WebMcpRuntimeContext)
  const [hasApi] = useState(hasAgentToolApi)

  if (!runtime || !hasApi || beta?.webmcp?.enabled === false) return null

  return (
    <WebMcpBoundary>
      <AgentRegistrar runtime={runtime} />
    </WebMcpBoundary>
  )
}
