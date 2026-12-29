import {lazy, Suspense, useMemo, useState} from 'react'
import {WebMcpRuntimeContext} from 'sanity/_singletons'

import {definePlugin} from '../config/definePlugin'
import {type ProviderProps} from '../config/studio/types'
import {useDocumentStore, useGrantsStore} from '../store/datastores'
import {getAgentToolHost} from './browser/getAgentToolHost'
import {StudioStateSync} from './components/StudioStateSync'
import {webmcpUsEnglishLocaleBundle} from './i18n'
import {createStudioStateStore} from './runtime/createStudioStateStore'
import {createWebMcpRuntime} from './runtime/createWebMcpRuntime'
import {getCapabilityDocumentActions} from './surfaces/documentAction'

const AgentRegistrar = lazy(() => import('./components/AgentRegistrar.lazy'))
const ConfirmationHost = lazy(() => import('./components/ConfirmationHost.lazy'))

/** @internal */
export const WEBMCP_NAME = 'sanity/webmcp'

const WebMcpStudioProvider = (props: ProviderProps) => {
  const documentStore = useDocumentStore()
  const grantsStore = useGrantsStore()
  const [host] = useState(getAgentToolHost)
  const [stateStore] = useState(createStudioStateStore)
  const runtime = useMemo(
    () => createWebMcpRuntime({getStudioState: stateStore.get, documentStore, grantsStore}),
    [stateStore, documentStore, grantsStore],
  )

  return (
    <WebMcpRuntimeContext value={runtime}>
      <StudioStateSync store={stateStore} />
      {props.renderDefault(props)}
      <Suspense fallback={null}>
        <ConfirmationHost confirmation={runtime.confirmation} />
        {host ? <AgentRegistrar host={host} runtime={runtime} /> : null}
      </Suspense>
    </WebMcpRuntimeContext>
  )
}

/**
 * Offers Studio tools and the workspace's capabilities to browser agents, and capabilities as
 * document actions. `getDefaultPlugins` only includes it when `beta.webmcp.enabled` is on.
 *
 * @internal
 */
export const webmcp = definePlugin({
  name: WEBMCP_NAME,
  document: {
    actions: (prev, {capabilities = [], schemaType}) => [
      ...prev,
      ...getCapabilityDocumentActions(capabilities, schemaType),
    ],
  },
  studio: {components: {provider: WebMcpStudioProvider}},
  i18n: {bundles: [webmcpUsEnglishLocaleBundle]},
})
