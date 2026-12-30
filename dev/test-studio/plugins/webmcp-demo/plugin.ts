import {definePlugin} from 'sanity'

import {confirmationProbe} from './confirmationProbe'

/** Demo capabilities for WebMCP. */
export const webMcpDemo = definePlugin({
  name: 'webmcp-demo',
  capabilities: [confirmationProbe],
})
