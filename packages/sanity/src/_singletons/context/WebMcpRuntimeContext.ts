import {createContext} from 'react'

import type {WebMcpRuntime} from '../../core/webmcp/types'

/**
 * `null` unless `beta.webmcp.enabled` is on.
 *
 * @internal
 */
export const WebMcpRuntimeContext = createContext<WebMcpRuntime | null>(null)
