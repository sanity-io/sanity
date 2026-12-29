import {definePlugin, type LayoutProps} from 'sanity'

import {useRegisterWebMcpTools} from './useRegisterWebMcpTools'

const WebMcpLayout = (props: LayoutProps) => {
  useRegisterWebMcpTools()
  return props.renderDefault(props)
}

/**
 * Proof of concept: exposes Studio tools to browser agents through WebMCP. Does nothing in browsers
 * without WebMCP. See `e2e/webmcp/README.md` for how to verify it and how to add a tool.
 */
export const webMcp = definePlugin({
  name: 'webmcp',
  studio: {components: {layout: WebMcpLayout}},
})
