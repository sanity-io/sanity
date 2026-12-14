import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {memo} from 'react'
import {
  type ReleaseDocument,
  type SanityDocumentLike,
  useDateTimeFormat,
  type UseDateTimeFormatOptions,
  usePerspective,
} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'

import {VersionChip} from '../../../../../../core/releases/components/documentHeader/VersionChip'
import {ReleaseTitle} from '../../../../../../core/releases/components/ReleaseTitle'
import {useFormatRelativeLocalePublishDate} from '../../../../../../core/releases/hooks/useFormatRelativeLocalePublishDate'
import {useActiveReleases} from '../../../../../../core/releases/store/useActiveReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../../core/releases/util/getReleaseTone'
import {isGoingToUnpublish} from '../../../../../../core/releases/util/isGoingToUnpublish'
import {isReleaseScheduledOrScheduling} from '../../../../../../core/releases/util/util'
import {getDraftId, getPublishedId, getVersionId} from '../../../../../../core/util/draftUtils'
import {useDocumentPerspectiveList} from '../../../../../hooks/useDocumentPerspectiveList'
import {useDocumentPane} from '../../../useDocumentPane'
import {useDocumentPaneInfo} from '../../../useDocumentPaneInfo'
import {NonReleaseVersionsSelect} from '../NonReleaseVersionsSelect'

const styles = stylex.create({
  tooltip: {
    maxWidth: 300,
  },
})

const TooltipContent = ({release}: {release: ReleaseDocument}) => {
  const {t} = useTranslation()
  const formatPublishDate = useFormatRelativeLocalePublishDate()

  if (release.state === 'archived') {
    return (
      <Text type="supporting" color="inherit" as="div" hasCapsize>
        {t('release.chip.tooltip.archived')}
      </Text>
    )
  }
  if (release.metadata.releaseType === 'asap') {
    return (
      <Text type="supporting" color="inherit" as="div" hasCapsize>
        {t('release.type.asap')}
      </Text>
    )
  }
  if (release.metadata.releaseType === 'scheduled') {
    const isActive = release.state === 'active'

    return (
      release.metadata.intendedPublishAt && (
        <Text type="supporting" color="inherit" as="div" hasCapsize>
          {isActive ? (
            <Translate
              t={t}
              i18nKey="release.chip.tooltip.intended-for-date"
              values={{
                date: formatPublishDate(release),
              }}
            />
          ) : (
            <Translate
              t={t}
              i18nKey="release.chip.tooltip.scheduled-for-date"
              values={{
                date: formatPublishDate(release),
              }}
            />
          )}
        </Text>
      )
    )
  }

  if (release.metadata.releaseType === 'undecided') {
    return (
      <Text type="supporting" color="inherit" as="div" hasCapsize>
        {t('release.type.undecided')}
      </Text>
    )
  }
  return null
}

const DATE_TIME_FORMAT: UseDateTimeFormatOptions = {
  dateStyle: 'medium',
  timeStyle: 'short',
}

export const DocumentPerspectiveList = memo(function DocumentPerspectiveList() {
  const {selectedPerspectiveName} = usePerspective()
  const {t} = useTranslation()
  const dateTimeFormat = useDateTimeFormat(DATE_TIME_FORMAT)
  const {loading} = useActiveReleases()
  const {editState, displayed, documentId} = useDocumentPane()
  const {documentType} = useDocumentPaneInfo()
  const documentGroupId = getPublishedId(documentId)
  const {
    filteredReleases,
    getVersionDisplay,
    getReleaseChipState,
    clearScheduledDraftPerspective,
    handlePerspectiveChange,
    handleVariantSelectionChange,
    isDraftDisabled,
    variantVersions,
    isDraftModelEnabled,
    isDraftSelected,
    isLiveEdit,
    isPublishedChipDisabled,
    isPublishSelected,
    nonReleaseVersions,
  } = useDocumentPerspectiveList()

  return (
    <>
      <VersionChip
        tooltipContent={
          <Text type="supporting" color="inherit" as="div" hasCapsize>
            {editState?.published && editState?.published?._updatedAt ? (
              <Translate
                t={t}
                i18nKey="release.chip.tooltip.published-date"
                values={{date: dateTimeFormat.format(new Date(editState?.published._updatedAt))}}
              />
            ) : (
              <>{t('release.chip.tooltip.not-published')}</>
            )}
          </Text>
        }
        disabled={isPublishedChipDisabled}
        onClick={() => handlePerspectiveChange('published')}
        selected={isPublishSelected}
        text={t('release.chip.published')}
        tone="positive"
        onCopyToDraftsComplete={clearScheduledDraftPerspective}
        contextValues={{
          documentGroupId,
          versionId: getPublishedId(documentGroupId),
          releases: filteredReleases.notCurrentReleases,
          releasesLoading: loading,
          documentType,
          bundleId: 'published',
          isVersion: false,
          disabled: !editState?.published,
        }}
      />
      {isDraftModelEnabled && (
        <VersionChip
          tooltipContent={
            <Text type="supporting" color="inherit" as="div" hasCapsize>
              {editState?.draft ? (
                <>
                  {editState?.draft._updatedAt ? (
                    <Translate
                      t={t}
                      i18nKey="release.chip.tooltip.edited-date"
                      values={{date: dateTimeFormat.format(new Date(editState?.draft._updatedAt))}}
                    />
                  ) : (
                    <Translate
                      t={t}
                      i18nKey="release.chip.tooltip.created-date"
                      values={{date: dateTimeFormat.format(new Date(editState?.draft._createdAt))}}
                    />
                  )}
                </>
              ) : (
                <>
                  {isLiveEdit
                    ? t('release.chip.tooltip.draft-disabled.live-edit')
                    : t('release.chip.tooltip.no-edits')}
                </>
              )}
            </Text>
          }
          selected={isDraftSelected}
          disabled={isDraftDisabled}
          text={t('release.chip.draft')}
          tone={editState?.draft ? 'caution' : 'neutral'}
          onClick={() => handlePerspectiveChange('drafts')}
          onCopyToDraftsComplete={clearScheduledDraftPerspective}
          contextValues={{
            documentGroupId,
            // With no draft the chip displays the published document, so act on that instead —
            // adding to a release should duplicate the content on screen.
            versionId:
              editState?.draft?._id ?? editState?.published?._id ?? getDraftId(documentGroupId),
            documentType: documentType,
            releases: filteredReleases.notCurrentReleases,
            releasesLoading: loading,
            bundleId: 'draft',
            isVersion: false,
          }}
        />
      )}
      {filteredReleases.inCreation && (
        <ReleaseTitle
          title={filteredReleases.inCreation.metadata.title}
          fallback={t('release.placeholder-untitled-release')}
          enableTooltip={false}
        >
          {({displayTitle, fullTitle, isTruncated}) => (
            <VersionChip
              tooltipContent={
                isTruncated ? (
                  <VStack gap={2} xstyle={styles.tooltip}>
                    <Text type="supporting" color="inherit" weight="medium" as="div" hasCapsize>
                      {fullTitle}
                    </Text>
                    <TooltipContent release={filteredReleases.inCreation!} />
                  </VStack>
                ) : (
                  <TooltipContent release={filteredReleases.inCreation!} />
                )
              }
              selected
              onClick={() => {}}
              locked={false}
              tone={getReleaseTone(filteredReleases.inCreation!)}
              text={displayTitle}
              onCopyToDraftsComplete={clearScheduledDraftPerspective}
              contextValues={{
                documentGroupId,
                versionId: getVersionId(
                  documentGroupId,
                  getReleaseIdFromReleaseDocumentId(filteredReleases.inCreation!._id),
                ),
                documentType,
                disabled: true,
                releases: filteredReleases.notCurrentReleases,
                releasesLoading: loading,
                bundleId: getReleaseIdFromReleaseDocumentId(filteredReleases.inCreation!._id),
                isVersion: true,
                release: filteredReleases.inCreation!,
              }}
            />
          )}
        </ReleaseTitle>
      )}

      {displayed &&
        filteredReleases.currentReleases?.map((release) => (
          <ReleaseTitle
            key={release._id}
            title={release.metadata.title}
            fallback={t('release.placeholder-untitled-release')}
            enableTooltip={false}
          >
            {({displayTitle, fullTitle, isTruncated}) => (
              <VersionChip
                tooltipContent={
                  isTruncated ? (
                    <VStack gap={2} xstyle={styles.tooltip}>
                      <Text type="supporting" color="inherit" weight="medium" as="div" hasCapsize>
                        {fullTitle}
                      </Text>
                      <TooltipContent release={release} />
                    </VStack>
                  ) : (
                    <TooltipContent release={release} />
                  )
                }
                {...getReleaseChipState(getReleaseIdFromReleaseDocumentId(release._id))}
                onClick={() => handlePerspectiveChange(release)}
                text={displayTitle}
                tone={getReleaseTone(release)}
                locked={isReleaseScheduledOrScheduling(release)}
                onCopyToDraftsComplete={clearScheduledDraftPerspective}
                contextValues={{
                  documentGroupId,
                  versionId: getVersionId(
                    documentGroupId,
                    getReleaseIdFromReleaseDocumentId(release._id),
                  ),
                  documentType,
                  releases: filteredReleases.notCurrentReleases,
                  releasesLoading: loading,
                  bundleId: getReleaseIdFromReleaseDocumentId(release._id),
                  isVersion: true,
                  release,
                  isGoingToUnpublish: editState?.version
                    ? isGoingToUnpublish(editState?.version as SanityDocumentLike)
                    : false,
                }}
              />
            )}
          </ReleaseTitle>
        ))}
      <NonReleaseVersionsSelect
        nonReleaseVersions={nonReleaseVersions}
        selectedPerspective={selectedPerspectiveName}
        onSelectBundle={(version) => {
          const scopeId = version._system.scopeId!
          handlePerspectiveChange(scopeId)
        }}
        onCopyToDraftsComplete={clearScheduledDraftPerspective}
        releases={filteredReleases.notCurrentReleases}
        releasesLoading={loading}
        documentType={documentType}
        getVersionDisplay={getVersionDisplay}
        mode="versions"
      />
      {variantVersions.length > 0 ? (
        <NonReleaseVersionsSelect
          nonReleaseVersions={variantVersions}
          selectedPerspective={selectedPerspectiveName}
          onSelectBundle={handleVariantSelectionChange}
          onCopyToDraftsComplete={clearScheduledDraftPerspective}
          releases={filteredReleases.notCurrentReleases}
          releasesLoading={loading}
          documentType={documentType}
          getVersionDisplay={getVersionDisplay}
          mode="variants"
        />
      ) : null}
    </>
  )
})
