import {type ReleaseDocument} from '@sanity/client'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {memo} from 'react'
import {IntentLink} from 'sanity/router'

import {MenuDivider} from '../../../../../kit'
import {Menu, type MenuProps} from '../../../../../ui-components/menu/Menu'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {type UseScheduledDraftMenuActionsReturn} from '../../../../singleDocRelease/hooks/useScheduledDraftMenuActions'
import {RELEASES_SCHEDULED_DRAFTS_INTENT} from '../../../../singleDocRelease/plugin'
import {useWorkspace} from '../../../../studio/workspace'
import {isPausedCardinalityOneRelease} from '../../../../util/releaseUtils'
import {type CopyToDraftsOptions} from '../../../hooks/useCopyToDrafts'
import {isReleaseScheduledOrScheduling} from '../../../util/util'
import {useHasCopyToDraftOption} from './CopyToDraftsMenuItem'
import {CopyToReleaseMenuGroup} from './CopyToReleaseMenuGroup'

interface ScheduledDraftContextMenuProps {
  /** How the menu opens, when no `MenuButton` does: `open`, `anchor` and the like. */
  menuProps?: MenuProps
  releases: ReleaseDocument[]
  bundleId: string
  onCreateRelease: () => void
  onCopyToDrafts: (options: CopyToDraftsOptions) => Promise<void>
  onCreateVersion: (targetId: string) => void
  disabled?: boolean
  isGoingToUnpublish?: boolean
  hasCreatePermission: boolean | null
  scheduledDraftMenuActions: UseScheduledDraftMenuActionsReturn
  documentType: string
  release?: ReleaseDocument
  /** Each gated on the matching `document.actions` id still being configured. */
  showPublishNow: boolean
  showEditSchedule: boolean
  showDeleteSchedule: boolean
}

export const ScheduledDraftContextMenu = memo(function ScheduledDraftContextMenu(
  props: ScheduledDraftContextMenuProps,
) {
  const {
    releases,
    bundleId,
    onCreateRelease,
    onCopyToDrafts,
    onCreateVersion,
    disabled,
    isGoingToUnpublish = false,
    hasCreatePermission,
    scheduledDraftMenuActions,
    documentType,
    release,
    showPublishNow,
    showEditSchedule,
    showDeleteSchedule,
    menuProps,
  } = props
  const {t} = useTranslation()
  const hasCopyToDraftOption = useHasCopyToDraftOption(documentType, bundleId)

  const isCopyToReleaseDisabled = disabled || !hasCreatePermission || isGoingToUnpublish
  const copyToReleaseOptions = releases.filter((r) => !isReleaseScheduledOrScheduling(r))
  const isReleasesEnabled = !!useWorkspace().releases?.enabled
  const showCopyToReleaseMenuItem = isReleasesEnabled && copyToReleaseOptions.length > 0
  const showCopySection = showCopyToReleaseMenuItem || hasCopyToDraftOption
  const showEditScheduleItem = showEditSchedule && !isPausedCardinalityOneRelease(release)
  const showCopyToDeleteDivider = showCopySection && showDeleteSchedule

  const {actions} = scheduledDraftMenuActions

  return (
    <Menu {...menuProps}>
      {showPublishNow && <MenuItem {...actions.publishNow} />}
      {showEditScheduleItem && <MenuItem {...actions.pauseToEdit} />}
      <IntentLink
        intent={RELEASES_SCHEDULED_DRAFTS_INTENT}
        params={{view: 'drafts'}}
        rel="noopener noreferrer"
        style={{textDecoration: 'none'}}
      >
        <MenuItem icon={CalendarIcon} text={t('release.action.view-scheduled-drafts')} />
      </IntentLink>
      {(showCopySection || showDeleteSchedule) && <MenuDivider />}
      {showCopySection && (
        <>
          <CopyToReleaseMenuGroup
            releases={copyToReleaseOptions}
            bundleId={bundleId}
            hasCopyToDraftOption={hasCopyToDraftOption}
            isReleasesEnabled={isReleasesEnabled}
            onCreateRelease={onCreateRelease}
            onCopyToDrafts={onCopyToDrafts}
            onCreateVersion={onCreateVersion}
            disabled={isCopyToReleaseDisabled}
            hasCreatePermission={hasCreatePermission}
            documentType={documentType}
          />
          {showCopyToDeleteDivider && <MenuDivider />}
        </>
      )}
      {showDeleteSchedule && <MenuItem {...actions.deleteSchedule} />}
    </Menu>
  )
})
