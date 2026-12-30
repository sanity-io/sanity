import {type PresentationPluginOptions} from '../../../presentation/types'
import {type Tool} from '../../config/types'
import {type WebMcpStudioState} from '../types'

type PresentationTool = Tool<PresentationPluginOptions>

/** @internal */
export const isPresentationTool = (tool: Tool | undefined): tool is PresentationTool =>
  tool?.__internalApplicationType === 'sanity/presentation'

/** @internal */
export const getPresentationTools = ({
  workspace,
}: Pick<WebMcpStudioState, 'workspace'>): PresentationTool[] =>
  workspace.tools.filter(isPresentationTool)

/** @internal */
export const getActiveTool = ({
  workspace,
  router,
}: Pick<WebMcpStudioState, 'workspace' | 'router'>): Tool | undefined =>
  workspace.tools.find(({name}) => name === router.state.tool)
