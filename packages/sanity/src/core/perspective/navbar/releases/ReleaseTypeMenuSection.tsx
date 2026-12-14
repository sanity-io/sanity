import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument, type ReleaseType} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {textStyles} from '../../../releases/textStyles'
import {getReleaseIdFromReleaseDocumentId} from '../../../releases/util/getReleaseIdFromReleaseDocumentId'
import {type ReleaseId, type ReleasesNavMenuItemPropsGetter} from '../../types'
import {usePerspective} from '../../usePerspective'
import {MenuSectionDivider} from '../MenuSectionDivider'
import {ReleasesMenuLabelIndicator} from './ReleasesLayerIndicator'
import {getRangePosition, ReleasesMenuItem, type LayerRange} from './ReleasesMenuItem'
import {type ScrollElement} from './useScrollIndicatorVisibility'

const styles = stylex.create({
  classic: {
    borderBottom: '1px solid var(--card-border-color)',
    padding: 4,
  },
  variants: {
    paddingBlock: 4,
    paddingInline: 8,
  },
})

const RELEASE_TYPE_LABELS: Record<ReleaseType, string> = {
  asap: 'release.type.asap',
  scheduled: 'release.type.scheduled',
  undecided: 'release.type.undecided',
}

export function ReleaseTypeMenuSection({
  releaseType,
  releases,
  range,
  currentGlobalBundleMenuItemRef,
  menuItemProps,
  onNavigateToRelease,
  showDivider = false,
  showStackLine = true,
  variantsEnabled = false,
}: {
  releaseType: ReleaseType
  releases: ReleaseDocument[]
  range: LayerRange
  currentGlobalBundleMenuItemRef: React.RefObject<ScrollElement>
  menuItemProps?: ReleasesNavMenuItemPropsGetter
  onNavigateToRelease?: () => void
  /** Draws the rule above the section, for a section with another group above it. */
  showDivider?: boolean
  /** The stack line joins the selected perspective to the releases under it. A filter hides it. */
  showStackLine?: boolean
  /** The variants beta's layout: a rule above the section instead of a border below it. */
  variantsEnabled?: boolean
}): React.JSX.Element | null {
  const {t} = useTranslation()
  const {selectedReleaseId} = usePerspective()

  const getMenuItemRef = useCallback(
    (releaseId: ReleaseId) =>
      selectedReleaseId === releaseId
        ? (currentGlobalBundleMenuItemRef as React.RefObject<HTMLDivElement>)
        : undefined,
    [currentGlobalBundleMenuItemRef, selectedReleaseId],
  )

  if (releases.length === 0) return null

  const {lastIndex, offsets} = range
  const releaseTypeOffset = offsets[releaseType]
  const labelWithinStack = showStackLine && releaseTypeOffset > 0 && lastIndex >= releaseTypeOffset

  return (
    <div {...stylex.props(variantsEnabled ? styles.variants : styles.classic)}>
      {showDivider && <MenuSectionDivider placement="start" />}
      <VStack gap={1}>
        <ReleasesMenuLabelIndicator withinRange={labelWithinStack}>
          <Text
            as="div"
            color="inherit"
            hasCapsize
            type="label"
            xstyle={[textStyles.muted, textStyles.eyebrow]}
          >
            {t(RELEASE_TYPE_LABELS[releaseType])}
          </Text>
        </ReleasesMenuLabelIndicator>
        <VStack gap={1}>
          {releases.map((release, index) => (
            <ReleasesMenuItem
              key={release._id}
              release={release}
              ref={getMenuItemRef(getReleaseIdFromReleaseDocumentId(release._id))}
              rangePosition={
                showStackLine ? getRangePosition(range, releaseTypeOffset + index) : undefined
              }
              menuItemProps={menuItemProps}
              onNavigateToRelease={onNavigateToRelease}
            />
          ))}
        </VStack>
      </VStack>
    </div>
  )
}
