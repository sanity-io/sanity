import {createContext} from 'react'

import type {WebMcpRuntime} from '../../core/webmcp/types'

/**
 * `null` while the runtime loads, and when nothing needs it: the workspace has no capabilities, and
 * WebMCP is turned off or missing in the browser.
 *
 * @internal
 */
export const WebMcpRuntimeContext = createContext<WebMcpRuntime | null>(null)
