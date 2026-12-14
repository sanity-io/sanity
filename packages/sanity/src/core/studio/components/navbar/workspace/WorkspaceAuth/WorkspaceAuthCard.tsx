import {ChevronRightIcon} from '@sanity/icons/ChevronRight'

import {SelectableCard} from '../../../../../../ui-components/selectableCard/SelectableCard'
import {type WorkspaceSummary} from '../../../../../config/types'
import {useWorkspaceLoginStatus} from '../hooks/useWorkspaceLoginStatus'
import {WorkspacePreview} from '../WorkspacePreview'

interface WorkspaceAuthCardProps {
  workspace: WorkspaceSummary
  onSelect: () => void
}

/**
 * A single workspace card on the login screen. Each card asks its workspace's auth store
 * independently, so the list renders immediately and each row resolves its state on its own.
 *
 * @internal
 */
export function WorkspaceAuthCard({workspace, onSelect}: WorkspaceAuthCardProps) {
  const state = useWorkspaceLoginStatus(workspace)

  return (
    <SelectableCard onClick={onSelect} padding={2} radius={2}>
      <WorkspacePreview
        icon={workspace?.icon}
        iconRight={ChevronRightIcon}
        state={state}
        subtitle={workspace?.subtitle}
        title={workspace?.title || workspace.name}
      />
    </SelectableCard>
  )
}
