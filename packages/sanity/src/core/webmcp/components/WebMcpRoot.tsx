import {useEffect, useMemo, useState} from 'react'

import {useDocumentStore, useGrantsStore} from '../../store/datastores'
import {createStudioStateStore} from '../runtime/createStudioStateStore'
import {createWebMcpRuntime} from '../runtime/createWebMcpRuntime'
import {type WebMcpRuntime} from '../types'
import {ConfirmationHost} from './ConfirmationHost'
import {StudioStateSync} from './StudioStateSync'

interface WebMcpRootProps {
  /** Called with `null` when the runtime goes away. */
  onRuntimeChange: (runtime: WebMcpRuntime | null) => void
}

/**
 * Runs WebMCP for the workspace. `AgentTools` offers the tools, from inside the Studio's layout.
 *
 * @internal
 */
export const WebMcpRoot = ({onRuntimeChange}: WebMcpRootProps) => {
  const documentStore = useDocumentStore()
  const grantsStore = useGrantsStore()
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
    </>
  )
}
