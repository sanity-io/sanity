import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {media} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type ReleaseDocument} from '@sanity/client'
import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {ClockIcon} from '@sanity/icons/Clock'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {PinIcon} from '@sanity/icons/Pin'
import {PinFilledIcon} from '@sanity/icons/PinFilled'
import {UserIcon} from '@sanity/icons/User'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useRef, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {DetailPropertiesPanel, type DetailPropertiesSection} from '../../../components/detailLayout'
import {RelativeTime} from '../../../components/RelativeTime'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {UserAvatar} from '../../../components/userAvatar/UserAvatar'
import {Details} from '../../../form/components/Details'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {usePerspective} from '../../../perspective/usePerspective'
import {useSetPerspective} from '../../../perspective/useSetPerspective'
import {useWorkspace} from '../../../studio/workspace'
import {ReleaseAvatar} from '../../components/ReleaseAvatar'
import {releasesLocaleNamespace} from '../../i18n'
import {useReleaseOperations} from '../../store/useReleaseOperations'
import {useReleasePermissions} from '../../store/useReleasePermissions'
import {getDocumentValidationLoading} from '../../util/getDocumentValidationLoading'
import {getReleaseIdFromReleaseDocumentId} from '../../util/getReleaseIdFromReleaseDocumentId'
import {isNotArchivedRelease} from '../../util/util'
import {containerStyles} from '../components/containerStyles'
import {ArchivedReleaseBanner} from './ArchivedReleaseBanner'
import {isCreateReleaseEvent, type ReleaseEvent} from './events/types'
import {ReleaseDetailsEditor} from './ReleaseDetailsEditor'
import {ReleaseTypePicker} from './ReleaseTypePicker'
import {ReleaseValidationBadge} from './ReleaseValidationBadge'
import {type DocumentInRelease} from './types'
import {ValidationProgressIndicator} from './ValidationProgressIndicator'

const RELEASE_IDENTITY_MIN_WIDTH = '280px'

const layout = stylex.create({
  padding8: {padding: 8},
  productionPadding: {
    paddingBlock: {
      default: 12,
      [media.media1]: 20,
      [media.media2]: 32,
    },
    paddingInline: 12,
  },
  identity: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: RELEASE_IDENTITY_MIN_WIDTH,
  },
})

function ReleaseDashboardDetailsProduction({
  release,
  documents,
  shouldDisplayError,
  shouldDisplayWarnings,
  isAtTimeRelease,
  isReleaseOpen,
}: {
  release: ReleaseDocument
  documents: DocumentInRelease[]
  shouldDisplayError: boolean
  shouldDisplayWarnings: boolean
  isAtTimeRelease: boolean
  isReleaseOpen: boolean
}) {
  const {t: tRelease} = useTranslation(releasesLocaleNamespace)
  const {t: tCore} = useTranslation()
  const releaseId = getReleaseIdFromReleaseDocumentId(release._id)
  const {selectedReleaseId} = usePerspective()
  const setPerspective = useSetPerspective()
  const {document} = useWorkspace()
  const {
    drafts: {enabled: isDraftModelEnabled},
  } = document

  const isSelected = releaseId === selectedReleaseId
  const releaseFullTitle = release.metadata.title || tCore('release.placeholder-untitled-release')

  const handlePinRelease = useCallback(() => {
    if (isSelected) {
      setPerspective(isDraftModelEnabled ? 'drafts' : 'published')
    } else {
      setPerspective(releaseId)
    }
  }, [isDraftModelEnabled, isSelected, releaseId, setPerspective])

  return (
    <VStack xstyle={containerStyles.size3}>
      <VStack xstyle={layout.productionPadding}>
        <HStack align="center" gap={1}>
          {isReleaseOpen && (
            <Button
              icon={isSelected ? PinFilledIcon : PinIcon}
              tooltipProps={{
                placement: 'top',
                content: isSelected
                  ? tRelease('dashboard.details.unpin-release')
                  : tRelease('dashboard.details.pin-release'),
              }}
              mode="bleed"
              onClick={handlePinRelease}
              radius="full"
              selected={isSelected}
              aria-label={
                isSelected
                  ? `${tRelease('dashboard.details.unpin-release')}: "${releaseFullTitle}"`
                  : `${tRelease('dashboard.details.pin-release')}: "${releaseFullTitle}"`
              }
              aria-live="assertive"
            />
          )}
          {isNotArchivedRelease(release) && <ReleaseTypePicker release={release} />}
          <ValidationProgressIndicator documents={documents} />
          {shouldDisplayError && (
            <HStack gap={2} padding={2} data-testid="release-error-details">
              <Icon icon={ErrorOutlineIcon} color="error" size="md" style={{margin: '-0.375rem'}} />
              <TextWithTone size={1} tone="critical">
                {isAtTimeRelease
                  ? tRelease('failed-schedule-title')
                  : tRelease('failed-publish-title')}
              </TextWithTone>
            </HStack>
          )}
          {shouldDisplayWarnings && (
            <HStack gap={2} padding={2} data-testid="release-permission-error-details">
              <Icon
                icon={WarningOutlineIcon}
                color="warning"
                size="md"
                style={{margin: '-0.375rem'}}
              />
              <TextWithTone size={1} tone="caution">
                {tRelease('permission-missing-title')}
              </TextWithTone>
            </HStack>
          )}
        </HStack>
        <div {...stylex.props(layout.padding8)}>
          <ReleaseDetailsEditor release={release} />
        </div>
        {shouldDisplayError && (
          <StudioCard padding={4} radius={4} tone="critical">
            <HStack gap={3}>
              <Icon icon={ErrorOutlineIcon} size="md" color="error" style={{margin: '-0.375rem'}} />
              <VStack gap={5}>
                <TextWithTone tone="critical" size={1} weight="semibold">
                  {isAtTimeRelease
                    ? tRelease('failed-schedule-title')
                    : tRelease('failed-publish-title')}
                </TextWithTone>
                <Details title={tRelease('error-details-title')}>
                  <TextWithTone tone="suggest" size={1}>
                    <code>{release.error?.message}</code>
                  </TextWithTone>
                </Details>
              </VStack>
            </HStack>
          </StudioCard>
        )}

        {shouldDisplayWarnings && (
          <StudioCard padding={4} radius={4} tone="caution">
            <HStack gap={3}>
              <Icon
                icon={WarningOutlineIcon}
                size="md"
                color="warning"
                style={{margin: '-0.375rem'}}
              />
              <VStack gap={3}>
                <TextWithTone tone="caution" size={1}>
                  {tRelease('permission-missing-title')}
                </TextWithTone>
                <TextWithTone tone="caution" size={1} muted>
                  {tRelease('permission-missing-description')}
                </TextWithTone>
              </VStack>
            </HStack>
          </StudioCard>
        )}

        {!isReleaseOpen && <ArchivedReleaseBanner release={release} />}
      </VStack>
    </VStack>
  )
}

export function ReleaseDashboardDetails({
  release,
  documents,
  events,
  loading = false,
}: {
  release: ReleaseDocument
  documents: DocumentInRelease[]
  events: ReleaseEvent[]
  /** True while the release documents are still loading — skeleton the count/status instead of
   * rendering an empty ("No documents" / "0") state prematurely. */
  loading?: boolean
}) {
  const {state} = release

  const {checkWithPermissionGuard} = useReleasePermissions()
  const {publishRelease, schedule} = useReleaseOperations()

  const {t: tRelease} = useTranslation(releasesLocaleNamespace)
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const createAuthor = events.find(isCreateReleaseEvent)?.author

  const validation = getDocumentValidationLoading(documents)
  const isFullyValidated = documents.length > 0 && validation.validatedCount === documents.length
  const statusGlyphIcon = validation.hasError
    ? ErrorOutlineIcon
    : isFullyValidated
      ? CheckmarkCircleIcon
      : ClockIcon
  const statusGlyph =
    documents.length === 0 ? undefined : (
      <Icon
        color={validation.hasError ? 'error' : isFullyValidated ? 'success' : 'secondary'}
        icon={statusGlyphIcon}
        size="md"
        style={{margin: '-0.375rem', display: 'block'}}
      />
    )

  const isAtTimeRelease = release?.metadata?.releaseType === 'scheduled'
  const isReleaseOpen = state !== 'archived' && state !== 'published'
  const isActive = release.state === 'active'
  const shouldDisplayError = isActive && typeof release.error !== 'undefined'
  const [shouldDisplayPermissionWarning, setShouldDisplayPermissionWarning] = useState(false)
  const shouldDisplayWarnings = isActive && shouldDisplayPermissionWarning
  const isMounted = useRef(false)
  useEffect(() => {
    isMounted.current = true

    // only run if the release is active
    if (isActive) {
      void checkWithPermissionGuard(publishRelease, release._id).then((hasPermission) => {
        if (isMounted.current) setShouldDisplayPermissionWarning(!hasPermission)
        return null
      })

      // if it's a release that can be scheduled, check if it can be scheduled
      if (release.metadata.intendedPublishAt && isAtTimeRelease) {
        void checkWithPermissionGuard(schedule, release._id, new Date()).then((hasPermission) => {
          if (isMounted.current) setShouldDisplayPermissionWarning(!hasPermission)
          return null
        })
      }
    }
    return () => {
      isMounted.current = false
    }
  }, [
    checkWithPermissionGuard,
    isActive,
    isAtTimeRelease,
    publishRelease,
    release._id,
    release.metadata.intendedPublishAt,
    schedule,
  ])

  if (!variantsEnabled) {
    return (
      <ReleaseDashboardDetailsProduction
        release={release}
        documents={documents}
        shouldDisplayError={shouldDisplayError}
        shouldDisplayWarnings={shouldDisplayWarnings}
        isAtTimeRelease={isAtTimeRelease}
        isReleaseOpen={isReleaseOpen}
      />
    )
  }

  return (
    <VStack xstyle={containerStyles.size3}>
      {/* Tight top padding: the header above already pads its bottom, so the title sits close under
          the breadcrumb instead of floating in a doubled gap. */}
      <VStack gap={5} paddingInline={3} paddingBlockStart={1} paddingBlockEnd={3}>
        {/* Clear zones: identity (title + description) on the left; a label -> value metadata panel
            on the right. Wraps to a single column on narrow widths (metadata stacks under the
            description). The pin control was removed (it's a global-perspective mode that belongs in
            the perspective bar, matching the Variants pin removal). */}
        <HStack align="start" gap={5} wrap="wrap">
          <div {...stylex.props(layout.identity)}>
            <ReleaseDetailsEditor release={release} />
          </div>
          <DetailPropertiesPanel
            testId="release-detail-metadata"
            sections={
              [
                {
                  rows: [
                    isNotArchivedRelease(release) && {
                      icon: <ReleaseAvatar release={release} padding={0} />,
                      label: tRelease('dashboard.details.metadata.schedule'),
                      value: <ReleaseTypePicker release={release} />,
                    },
                    {
                      icon: statusGlyph,
                      label: tRelease('dashboard.details.metadata.status'),
                      value: loading ? (
                        <Skeleton data-ui="Skeleton" height={11} radius={1} width={48} />
                      ) : (
                        <ReleaseValidationBadge documents={documents} />
                      ),
                    },
                    {
                      icon: (
                        <Icon
                          icon={DocumentsIcon}
                          size="md"
                          color="secondary"
                          style={{margin: '-0.375rem'}}
                        />
                      ),
                      label: tRelease('dashboard.details.metadata.documents'),
                      value: loading ? (
                        <Skeleton data-ui="Skeleton" height={11} radius={1} width={24} />
                      ) : (
                        String(documents.length)
                      ),
                    },
                    {
                      icon: createAuthor ? (
                        <UserAvatar size={0} user={createAuthor} />
                      ) : (
                        <Icon
                          icon={UserIcon}
                          size="md"
                          color="secondary"
                          style={{margin: '-0.375rem'}}
                        />
                      ),
                      label: tRelease('dashboard.details.metadata.created'),
                      value: (
                        <Text as="div" hasCapsize type="supporting">
                          <RelativeTime time={release._createdAt} useTemporalPhrase minimal />
                        </Text>
                      ),
                    },
                  ],
                },
              ] satisfies DetailPropertiesSection[]
            }
          />
        </HStack>
        {shouldDisplayError && (
          <StudioCard padding={4} radius={4} tone="critical" data-testid="release-error-details">
            <HStack gap={3}>
              <Icon icon={ErrorOutlineIcon} size="md" color="error" style={{margin: '-0.375rem'}} />
              <VStack gap={5}>
                <TextWithTone tone="critical" size={1} weight="semibold">
                  {isAtTimeRelease
                    ? tRelease('failed-schedule-title')
                    : tRelease('failed-publish-title')}
                </TextWithTone>
                <Details title={tRelease('error-details-title')}>
                  <TextWithTone tone="suggest" size={1}>
                    <code>{release.error?.message}</code>
                  </TextWithTone>
                </Details>
              </VStack>
            </HStack>
          </StudioCard>
        )}

        {shouldDisplayWarnings && (
          <StudioCard
            padding={4}
            radius={4}
            tone="caution"
            data-testid="release-permission-error-details"
          >
            <HStack gap={3}>
              <Icon
                icon={WarningOutlineIcon}
                size="md"
                color="warning"
                style={{margin: '-0.375rem'}}
              />
              <VStack gap={3}>
                <TextWithTone tone="caution" size={1}>
                  {tRelease('permission-missing-title')}
                </TextWithTone>
                <TextWithTone tone="caution" size={1} muted>
                  {tRelease('permission-missing-description')}
                </TextWithTone>
              </VStack>
            </HStack>
          </StudioCard>
        )}

        {!isReleaseOpen && <ArchivedReleaseBanner release={release} />}
      </VStack>
    </VStack>
  )
}
