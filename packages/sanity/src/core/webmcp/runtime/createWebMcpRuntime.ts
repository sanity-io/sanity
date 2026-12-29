import {createBuiltinActionProvider} from '../builtins'
import {createDocumentService} from '../documents/createDocumentService'
import {type AgentTool, type StudioActionProvider, type WebMcpRuntime} from '../types'
import {createCapabilityActionProvider} from './capabilityActionProvider'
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
    actionProviders: createRegistry<StudioActionProvider>(),
    componentTools: createRegistry<AgentTool>(),
  }
  runtime.actionProviders.register(createBuiltinActionProvider(runtime))
  runtime.actionProviders.register(createCapabilityActionProvider(runtime))

  return runtime
}
