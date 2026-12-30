import {createDocumentService} from '../documents/createDocumentService'
import {type AgentTool, type OpenDocument, type WebMcpRuntime} from '../types'
import {createConfirmationController} from './confirmation'
import {createRegistry} from './createRegistry'
import {runCapability} from './runCapability'

/** @internal */
export type WebMcpRuntimeOptions = Pick<
  WebMcpRuntime,
  'getStudioState' | 'documentStore' | 'grantsStore'
>

/** @internal */
export const createWebMcpRuntime = (options: WebMcpRuntimeOptions): WebMcpRuntime => {
  const runtime: WebMcpRuntime = {
    ...options,
    documents: createDocumentService(options),
    confirmation: createConfirmationController(),
    runCapability: (runOptions) => runCapability(runtime, runOptions),
    openDocuments: createRegistry<OpenDocument>(),
    componentTools: createRegistry<AgentTool>(),
  }

  return runtime
}
