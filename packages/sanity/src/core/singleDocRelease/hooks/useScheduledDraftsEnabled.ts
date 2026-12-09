import {useWorkspace} from '../../studio/workspace'

/**
 * @internal
 * @returns boolean indicating if the scheduled drafts feature is enabled
 */
export function useScheduledDraftsEnabled(): boolean {
  const workspace = useWorkspace()
  const isEnabled = Boolean(workspace.scheduledDrafts?.enabled)

  return isEnabled
}
