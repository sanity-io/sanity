import {type ReleaseDocument} from '@sanity/client'
import {usePerspective, useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text, Flex, type TextProps} from 'ui5'

import {useSetPerspective} from '../../../../../core/perspective/useSetPerspective'
import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {useDocumentVersions} from '../../../../../core/releases/hooks/useDocumentVersions'
import {useOnlyHasVersions} from '../../../../../core/releases/hooks/useOnlyHasVersions'
import {useActiveReleases} from '../../../../../core/releases/store/useActiveReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {getVersionFromId, isSystemBundle, isVersionId} from '../../../../../core/util/draftUtils'
import {isCardinalityOneRelease} from '../../../../../core/util/releaseUtils'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {useFormBannersAllowed} from './bannerConditions'

function VersionBadge({
  displayTitle,
}: {
  children?: React.ReactNode
  displayTitle?: React.ReactNode
}) {
  return <VersionInlineBadge>{displayTitle}</VersionInlineBadge>
}

/** The active releases, other than scheduled drafts, that hold a version of the document. */
function getReleasesWithVersion(
  activeReleases: ReleaseDocument[],
  documentVersions: string[],
): ReleaseDocument[] {
  return activeReleases.filter((release) => {
    const hasDocumentVersion = documentVersions.some(
      (versionId) =>
        getReleaseIdFromReleaseDocumentId(release._id) === (getVersionFromId(versionId) ?? ''),
    )
    return hasDocumentVersion && !isCardinalityOneRelease(release)
  })
}

/**
 * The document only exists in releases, and the drafts or published perspective is pinned. Open
 * in release switches to the release of the displayed version.
 */
export function useOpenReleaseToEditBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const {displayed, documentId: paneDocumentId} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const {data: activeReleases} = useActiveReleases()
  const setPerspective = useSetPerspective()
  // With Variants off the action keeps the release's tone; with Variants on it is the neutral primary
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const allowed = useFormBannersAllowed()

  const documentId = displayed?._id ?? paneDocumentId
  const onlyHasVersions = useOnlyHasVersions({documentId})
  const {data: documentVersions} = useDocumentVersions({documentId})

  if (
    !allowed ||
    !isVersionId(documentId) ||
    !onlyHasVersions ||
    !isSystemBundle(selectedPerspective)
  ) {
    return null
  }

  const releases = getReleasesWithVersion(activeReleases, documentVersions)
  if (releases.length === 0) return null

  const releaseId = getVersionFromId(documentId) ?? ''
  const currentRelease = activeReleases.find((release) => release._id.includes(releaseId))
  const tone = currentRelease && getReleaseTone(currentRelease)
  const firstRelease = releases[0]
  const fallback = tCore('release.placeholder-untitled-release')

  return {
    tone,
    testId: 'open-release-to-edit-banner',
    content: (
      <Text size={1} as="div" trim={true} tone={tone as TextProps['tone']}>
        <Flex flexDirection={'row'} gap={1} flexWrap="wrap">
          <ReleaseTitle title={firstRelease.metadata.title} fallback={fallback}>
            {({displayTitle}) =>
              releases.length > 1 ? (
                <Translate
                  t={t}
                  i18nKey="banners.release.navigate-to-edit-description-multiple"
                  components={{VersionBadge}}
                  componentProps={{displayTitle}}
                  values={{count: releases.length - 1}}
                />
              ) : (
                <Translate
                  t={t}
                  i18nKey="banners.release.navigate-to-edit-description-single"
                  components={{VersionBadge}}
                  componentProps={{displayTitle}}
                />
              )
            }
          </ReleaseTitle>
        </Flex>
      </Text>
    ),
    action: {
      text: t('banners.release.action.open-to-edit'),
      tone: variantsEnabled ? undefined : tone,
      onClick: () => setPerspective(releaseId),
      mode: 'default',
    },
  }
}
