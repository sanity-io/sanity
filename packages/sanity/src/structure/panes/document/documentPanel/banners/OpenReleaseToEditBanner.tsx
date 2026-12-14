import {useCallback, useMemo} from 'react'
import {useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'

import {useSetPerspective} from '../../../../../core/perspective/useSetPerspective'
import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {useDocumentVersions} from '../../../../../core/releases/hooks/useDocumentVersions'
import {useOnlyHasVersions} from '../../../../../core/releases/hooks/useOnlyHasVersions'
import {useActiveReleases} from '../../../../../core/releases/store/useActiveReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {getVersionFromId, isVersionId} from '../../../../../core/util/draftUtils'
import {isCardinalityOneRelease} from '../../../../../core/util/releaseUtils'
import {Flex, Text, type TextProps} from '../../../../../ui-kit'
import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

export function OpenReleaseToEditBanner({
  documentId,
  isPinnedDraftOrPublished,
}: {
  documentId: string
  isPinnedDraftOrPublished: boolean
}): React.JSX.Element | null {
  const onlyHasVersions = useOnlyHasVersions({documentId})

  /** this banner should only be rendered in specific cases
   * 1. when the document is not a draft or published
   * 2. when the document only has version or versions
   * 3. when the global perspective is not set (published or draft)
   */

  if (!isVersionId(documentId)) {
    return null
  }

  if (!onlyHasVersions || !isPinnedDraftOrPublished) {
    return null
  }

  return <OpenReleaseToEditBannerInner documentId={documentId} />
}

function VersionBadge({
  displayTitle,
}: {
  children?: React.ReactNode
  displayTitle?: React.ReactNode
}) {
  return <VersionInlineBadge>{displayTitle}</VersionInlineBadge>
}

function OpenReleaseToEditBannerInner({documentId}: {documentId: string}) {
  const {data: activeReleases} = useActiveReleases()
  const setPerspective = useSetPerspective()
  const releaseId = getVersionFromId(documentId) ?? ''
  const currentVersion = useMemo(
    () => activeReleases.find((version) => version._id.includes(releaseId)),
    [activeReleases, releaseId],
  )
  const {t: tCore} = useTranslation()

  const {data: documentVersions} = useDocumentVersions({documentId})

  const documentVersionReleases = useMemo(
    () =>
      activeReleases.filter((version) => {
        const hasDocumentVersion = documentVersions.find((release) => {
          const r = getVersionFromId(release) ?? ''
          return getReleaseIdFromReleaseDocumentId(version._id) === r
        })
        return hasDocumentVersion && !isCardinalityOneRelease(version)
      }),
    [activeReleases, documentVersions],
  )
  const tone = currentVersion && getReleaseTone(currentVersion)
  // With Variants off the action keeps the release's tone; with Variants on it is the neutral primary
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const {t} = useTranslation(structureLocaleNamespace)

  const handleGoToEdit = useCallback(async () => {
    setPerspective(releaseId)
  }, [releaseId, setPerspective])

  if (documentVersionReleases.length === 0) {
    return null
  }

  const firstRelease = documentVersionReleases[0]
  const fallback = tCore('release.placeholder-untitled-release')

  return (
    <Banner
      tone={tone}
      data-testid="open-release-to-edit-banner"
      content={
        <Text size={1} as="div" trim={true} tone={tone as TextProps['tone']}>
          <Flex flexDirection={'row'} gap={1} flexWrap="wrap">
            <ReleaseTitle title={firstRelease.metadata.title} fallback={fallback}>
              {({displayTitle}) =>
                documentVersionReleases.length > 1 ? (
                  <Translate
                    t={t}
                    i18nKey="banners.release.navigate-to-edit-description-multiple"
                    components={{VersionBadge}}
                    componentProps={{displayTitle}}
                    values={{count: documentVersionReleases.length - 1}}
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
      }
      action={
        documentVersionReleases.length > 0
          ? {
              text: t('banners.release.action.open-to-edit'),
              tone: variantsEnabled ? undefined : tone,
              onClick: handleGoToEdit,
              mode: 'default',
            }
          : undefined
      }
    />
  )
}
