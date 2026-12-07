import {TrashIcon} from '@sanity/icons/Trash'

import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {ContextMenuButton} from '../../../components/contextMenuButton/ContextMenuButton'
import {type ScheduledPublishingSource} from '../../__telemetry__/scheduledPublishing.telemetry'
import useScheduleOperation from '../../hooks/useScheduleOperation'
import {type Schedule} from '../../types'

interface Props {
  onDelete?: () => void
  schedule: Schedule
  source: ScheduledPublishingSource
}

/**
 * 'Fallback' context menu used with schedules that don't have any valid associated documentType.
 * Currently, all users can delete schedules that don't have any associated documents, so we don't need to check for permissions here.
 *
 * Intentionally not gated on `document.actions`: there is no `schemaType` to build
 * `{schemaType, documentId, versionType, releaseId}`, and delete-schedule has no honest action id.
 * Remediation UI for orphaned or deleted documents.
 */
export const FallbackContextMenu = (props: Props) => {
  const {onDelete, schedule, source} = props
  const {deleteSchedule} = useScheduleOperation(source)

  const handleDelete = () => {
    void deleteSchedule({schedule}).then(() => onDelete?.())
  }

  return (
    <MenuButton
      button={<ContextMenuButton />}
      id="contextMenu"
      menu={
        <Menu>
          <MenuItem
            icon={TrashIcon}
            onClick={handleDelete}
            text="Delete schedule"
            tone="critical"
          />
        </Menu>
      }
      popover={{placement: 'left', portal: true, tone: 'default'}}
    />
  )
}
