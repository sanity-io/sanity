import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'
import {CopyIcon} from '@sanity/icons/Copy'
import * as stylex from '@stylexjs/stylex'
import {memo} from 'react'

import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {MenuGroup} from '../../../../../ui-components/menuGroup/MenuGroup'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {type CopyToDraftsOptions} from '../../../hooks/useCopyToDrafts'
import {CreateReleaseMenuItem} from '../../CreateReleaseMenuItem'
import {CopyToDraftsMenuItem} from './CopyToDraftsMenuItem'
import {VersionContextMenuItem} from './VersionContextMenuItem'

const styles = stylex.create({
  // Each child keeps its height, so the list scrolls instead of squeezing its rows
  list: {
    maxHeight: 200,
    maxWidth: 300,
    overflowY: 'auto',
  },
})

interface CopyToReleaseMenuGroupProps {
  releases: ReleaseDocument[]
  bundleId: string
  onCreateRelease: () => void
  onCopyToDrafts: (options: CopyToDraftsOptions) => Promise<void>
  onCreateVersion: (targetId: string) => void
  disabled: boolean
  hasCreatePermission: boolean | null
  documentType: string
  hasCopyToDraftOption?: boolean
  isReleasesEnabled?: boolean
}

export const CopyToReleaseMenuGroup = memo(function CopyToReleaseMenuGroup(
  props: CopyToReleaseMenuGroupProps,
) {
  const {
    releases,
    bundleId,
    onCreateRelease,
    onCopyToDrafts,
    onCreateVersion,
    disabled,
    isReleasesEnabled,
    hasCreatePermission,
    hasCopyToDraftOption,
    documentType,
  } = props
  const {t} = useTranslation()

  return (
    <MenuGroup
      icon={CopyIcon}
      popover={{placement: 'right-start', fallbackPlacements: ['left-start']}}
      text={t('release.action.copy-to')}
      disabled={disabled}
      tooltipProps={{
        disabled: hasCreatePermission === true,
        content: t('release.action.permission.error'),
      }}
      data-testid="copy-version-to-release-button-group"
    >
      {(hasCopyToDraftOption || releases.length > 0) && (
        <VStack key={bundleId} gap={1} xstyle={styles.list}>
          {hasCopyToDraftOption && (
            <CopyToDraftsMenuItem
              documentType={documentType}
              fromRelease={bundleId}
              onClick={onCopyToDrafts}
            />
          )}
          {releases.map((targetRelease) => {
            return (
              <MenuItem
                key={targetRelease._id}
                as="a"
                onClick={() => onCreateVersion(targetRelease._id)}
                renderMenuItem={() => <VersionContextMenuItem release={targetRelease} />}
              />
            )
          })}
        </VStack>
      )}
      {isReleasesEnabled && (hasCopyToDraftOption || releases.length > 0) && <MenuDivider />}
      {isReleasesEnabled && <CreateReleaseMenuItem onCreateRelease={onCreateRelease} />}
    </MenuGroup>
  )
})
