import {useWorkspace} from '../../studio/workspace'

/**
 * Whether the workspace shows which app a change was made through (`beta.actorAttribution`).
 *
 * @internal
 */
export function useActorAttributionEnabled(): boolean {
  return useWorkspace().beta?.actorAttribution?.enabled === true
}
