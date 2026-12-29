import {lazy, Suspense, useState} from 'react'
import {WebMcpRuntimeContext} from 'sanity/_singletons'

import {ErrorBoundary} from '../../ui-components/errorBoundary/ErrorBoundary'
import {definePlugin} from '../config/definePlugin'
import {type ProviderProps} from '../config/studio/types'
import {useWorkspace} from '../studio/workspace'
import {hasAgentToolApi} from './hasAgentToolApi'
import {webmcpUsEnglishLocaleBundle} from './i18n'
import {getCapabilityDocumentActions} from './surfaces/documentAction'
import {type WebMcpRuntime} from './types'

const WebMcpRoot = lazy(() => import('./components/WebMcpRoot.lazy'))

/** @internal */
export const WEBMCP_NAME = 'sanity/webmcp'

const WebMcpStudioProvider = (props: ProviderProps) => {
  const {beta, capabilities = []} = useWorkspace()
  const [hasApi] = useState(hasAgentToolApi)
  const [runtime, setRuntime] = useState<WebMcpRuntime | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  const isOfferedToAgents = hasApi && beta?.webmcp?.enabled !== false
  const isNeeded = (isOfferedToAgents || capabilities.length > 0) && !hasFailed

  return (
    <WebMcpRuntimeContext value={runtime}>
      {props.renderDefault(props)}
      {isNeeded ? (
        // Every Studio gets this without asking for it, so a failure must not take the Studio down
        <ErrorBoundary onCatch={() => setHasFailed(true)}>
          <Suspense fallback={null}>
            <WebMcpRoot isOfferedToAgents={isOfferedToAgents} onRuntimeChange={setRuntime} />
          </Suspense>
        </ErrorBoundary>
      ) : null}
    </WebMcpRuntimeContext>
  )
}

/**
 * Offers Studio tools and the workspace's capabilities to browser agents, and capabilities as
 * document actions. `beta.webmcp.enabled` only controls what agents get.
 *
 * @internal
 */
export const webmcp = definePlugin({
  name: WEBMCP_NAME,
  document: {
    actions: (prev, {capabilities, schemaType}) =>
      capabilities ? [...prev, ...getCapabilityDocumentActions(capabilities, schemaType)] : prev,
  },
  studio: {components: {provider: WebMcpStudioProvider}},
  i18n: {bundles: [webmcpUsEnglishLocaleBundle]},
})
