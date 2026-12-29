import {useEffect, useMemo, useState} from 'react'

import {useDocumentStore, useGrantsStore} from '../../store/datastores'
import {getAgentToolHost} from '../browser/getAgentToolHost'
import {createStudioStateStore} from '../runtime/createStudioStateStore'
import {createWebMcpRuntime} from '../runtime/createWebMcpRuntime'
import {type WebMcpRuntime} from '../types'
import {AgentRegistrar} from './AgentRegistrar'
import {ConfirmationHost} from './ConfirmationHost'
import {StudioStateSync} from './StudioStateSync'

interface WebMcpRootProps {
  isOfferedToAgents: boolean
  /** Called with `null` when the runtime goes away. */
  onRuntimeChange: (runtime: WebMcpRuntime | null) => void
}

/** @internal */
export const WebMcpRoot = ({isOfferedToAgents, onRuntimeChange}: WebMcpRootProps) => {
  const documentStore = useDocumentStore()
  const grantsStore = useGrantsStore()
  const [host] = useState(getAgentToolHost)
  const [stateStore] = useState(createStudioStateStore)
  const runtime = useMemo(
    () => createWebMcpRuntime({getStudioState: stateStore.get, documentStore, grantsStore}),
    [stateStore, documentStore, grantsStore],
  )

  useEffect(() => {
    onRuntimeChange(runtime)
    return () => onRuntimeChange(null)
  }, [onRuntimeChange, runtime])

  return (
    <>
      <StudioStateSync store={stateStore} />
      <ConfirmationHost confirmation={runtime.confirmation} />
      {isOfferedToAgents && host ? <AgentRegistrar host={host} runtime={runtime} /> : null}
    </>
  )
}
