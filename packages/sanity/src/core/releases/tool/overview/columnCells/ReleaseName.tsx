import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {PinIcon} from '@sanity/icons/Pin'
import {PinFilledIcon} from '@sanity/icons/PinFilled'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'
import {IntentLink} from 'sanity/router'

import {Button} from '../../../../../ui-components/button/Button'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../../astryx'
import {PREVIEW_SIZES} from '../../../../components/previews/constants'
import {TitleSkeleton} from '../../../../components/previews/general/DetailPreview.styled'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {usePerspective} from '../../../../perspective/usePerspective'
import {useSetPerspective} from '../../../../perspective/useSetPerspective'
import {useWorkspace} from '../../../../studio/workspace'
import {ReleaseDetailLinkClicked} from '../../../__telemetry__/releases.telemetry'
import {ReleaseAvatar} from '../../../components/ReleaseAvatar'
import {ReleaseTitle} from '../../../components/ReleaseTitle'
import {releasesLocaleNamespace} from '../../../i18n'
import {RELEASES_INTENT} from '../../../plugin'
import {getReleaseIdFromReleaseDocumentId} from '../../../util/getReleaseIdFromReleaseDocumentId'
import {type VisibleColumn} from '../../components/Table/types'
import {type TableRelease} from '../ReleasesOverview'

const layout = stylex.create({
  noUnderline: {textDecoration: 'none'},
  boxLayout: {paddingBlock: 4, paddingLeft: 12, paddingRight: 8, flexBasis: '0%', flexGrow: 1},
  boxLayout2: {flexBasis: 'auto', flexGrow: 0, flexShrink: 0},
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
  flex1: {flex: 1},
})

export const ReleaseNameCell: VisibleColumn<TableRelease>['cell'] = ({
  cellProps,
  datum: release,
}) => {
  const {t} = useTranslation(releasesLocaleNamespace)
  const {t: tCore} = useTranslation()
  const telemetry = useTelemetry()
  const {selectedReleaseId} = usePerspective()
  const setPerspective = useSetPerspective()
  const {state} = release
  const releaseId = release.isLoading ? 'loading' : getReleaseIdFromReleaseDocumentId(release._id)
  const isArchived = state === 'archived'
  const isReleasePinned = releaseId === selectedReleaseId
  const {document} = useWorkspace()
  const {
    drafts: {enabled: isDraftModelEnabled},
  } = document

  const handlePinRelease = useCallback(() => {
    if (isReleasePinned) {
      setPerspective(isDraftModelEnabled ? 'drafts' : 'published')
    } else {
      setPerspective(releaseId)
    }
  }, [isDraftModelEnabled, isReleasePinned, releaseId, setPerspective])

  if (release.isLoading) {
    return (
      <VStack {...cellProps} xstyle={layout.boxLayout}>
        <HStack align="center" gap={2}>
          <Skeleton
            data-ui="Skeleton"
            height={PREVIEW_SIZES.default.media.height}
            radius={1}
            width={PREVIEW_SIZES.default.media.width}
          />
          <TitleSkeleton />
        </HStack>
      </VStack>
    )
  }

  const pinButtonIcon = isReleasePinned ? PinFilledIcon : PinIcon
  const releaseTitle = release.metadata.title || tCore('release.placeholder-untitled-release')
  const title = (
    <HStack align="center" gap={2}>
      <div {...stylex.props(layout.boxLayout2)}>
        <ReleaseAvatar release={release} size="small" fontSize={2} />
      </div>
      <VStack gap={2} xstyle={layout.flexBasis0FlexGrow1}>
        <HStack align="center" gap={2}>
          <ReleaseTitle
            title={release.metadata.title}
            fallback={tCore('release.placeholder-untitled-release')}
            textProps={{size: 1, weight: 'medium'}}
          />
        </HStack>
      </VStack>
    </HStack>
  )

  return (
    <VStack {...cellProps} xstyle={layout.boxLayout}>
      <Tooltip
        disabled={!release.isDeleted}
        content={
          <Text as="div" hasCapsize type="supporting">
            <Translate t={t} i18nKey="deleted-release" values={{title: releaseTitle}} />
          </Text>
        }
      >
        <HStack align="center" gap={3}>
          <Button
            tooltipProps={{
              disabled: isArchived || release.state === 'published',
              content: isReleasePinned
                ? t('dashboard.details.unpin-release')
                : t('dashboard.details.pin-release'),
            }}
            disabled={isArchived || release.state === 'published'}
            icon={pinButtonIcon}
            mode="bleed"
            data-testid="pin-release-button"
            onClick={handlePinRelease}
            radius="full"
            selected={isReleasePinned}
            aria-label={
              isReleasePinned
                ? `${t('dashboard.details.unpin-release')}: "${releaseTitle}"`
                : `${t('dashboard.details.pin-release')}: "${releaseTitle}"`
            }
            aria-live="assertive"
          />
          {release.isDeleted ? (
            <StudioCard padding={2} radius={2} tone="transparent" xstyle={layout.flex1}>
              {title}
            </StudioCard>
          ) : (
            <StudioCard
              as={IntentLink}
              data-as="a"
              intent={RELEASES_INTENT}
              onClick={() =>
                telemetry.log(ReleaseDetailLinkClicked, {location: 'releases_overview'})
              }
              padding={2}
              params={{id: releaseId}}
              radius={2}
              tone="inherit"
              xstyle={[layout.flex1, layout.noUnderline]}
            >
              {title}
            </StudioCard>
          )}
        </HStack>
      </Tooltip>
    </VStack>
  )
}
