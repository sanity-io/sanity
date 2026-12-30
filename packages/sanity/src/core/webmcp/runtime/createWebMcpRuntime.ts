import {type Observable, Subject} from 'rxjs'

import {createDocumentService} from '../documents/createDocumentService'
import {type AgentTool, type OpenDocument, type WebMcpRuntime} from '../types'
import {createConfirmationController} from './confirmation'
import {createRegistry} from './createRegistry'
import {type AgentChange, runCapability} from './runCapability'

/** @internal */
export type WebMcpRuntimeOptions = Pick<
  WebMcpRuntime,
  'getStudioState' | 'documentStore' | 'grantsStore'
>

/** @internal */
export interface WebMcpRuntimeOwner {
  runtime: WebMcpRuntime
  /** Emits after an agent ran a capability that can change something. */
  agentChanges$: Observable<AgentChange>
  /** Returns a function that aborts the calls in progress. React may start and stop it repeatedly. */
  start: () => () => void
}

/** @internal */
export const createWebMcpRuntime = (options: WebMcpRuntimeOptions): WebMcpRuntimeOwner => {
  const agentChanges$ = new Subject<AgentChange>()
  let lifetime = new AbortController()

  const runtime: WebMcpRuntime = {
    ...options,
    documents: createDocumentService(options),
    confirmation: createConfirmationController(),
    runCapability: (runOptions) =>
      runCapability(
        runtime,
        {...runOptions, signal: AbortSignal.any([runOptions.signal, lifetime.signal])},
        {onAgentChange: (change) => agentChanges$.next(change)},
      ),
    openDocuments: createRegistry<OpenDocument>(),
    componentTools: createRegistry<AgentTool>(),
  }

  return {
    runtime,
    agentChanges$: agentChanges$.asObservable(),
    start: () => {
      const controller = new AbortController()
      lifetime = controller
      return () => controller.abort()
    },
  }
}
