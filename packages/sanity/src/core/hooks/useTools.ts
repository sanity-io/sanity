import {type Tool} from '../config/types'
import {useWorkspace} from '../studio/workspace'

/**
 * React hook that returns the tools configured for the current workspace.
 * Use it from a custom component that needs to list tools or look up a {@link Tool} by name.
 *
 * @public
 */
export function useTools(): Tool[] {
  return useWorkspace().tools
}
