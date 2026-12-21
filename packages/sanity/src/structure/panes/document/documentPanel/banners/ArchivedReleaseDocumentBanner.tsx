import {type TargetPerspective, usePerspective} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {ReleaseTitle} from '../../../../../core/releases/components/ReleaseTitle'
import {VersionInlineBadge} from '../../../../../core/releases/components/VersionInlineBadge'
import {useArchivedReleases} from '../../../../../core/releases/store/useArchivedReleases'
import {LATEST} from '../../../../../core/releases/util/const'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../../../core/releases/util/getReleaseTone'
import {isCardinalityOneRelease} from '../../../../../core/util/releaseUtils'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'

function VersionBadge({
  children,
  release,
}: {
  children?: React.ReactNode
  release?: TargetPerspective
}) {
  return (
    <VersionInlineBadge $tone={getReleaseTone(release ?? LATEST)}>{children}</VersionInlineBadge>
  )
}

/**
 * The pane shows a version from an archived or published release (the `historyVersion` param), or
 * an archived scheduled draft.
 */
export function useArchivedReleaseDocumentBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {t: tCore} = useTranslation()
  const {data: archivedReleases} = useArchivedReleases()
  const {selectedPerspectiveName} = usePerspective()
  const {params, setParams} = usePaneRouter()

  // An archived scheduled draft is no longer among the active releases, so the selected
  // perspective falls back to a plain release id. It is resolved from the archived releases, where
  // a scheduled draft is a cardinality-one release.
  const archivedScheduledDraft = archivedReleases.find(
    (release) =>
      getReleaseIdFromReleaseDocumentId(release._id) === selectedPerspectiveName &&
      isCardinalityOneRelease(release),
  )
  const releaseId =
    params?.historyVersion ??
    (archivedScheduledDraft
      ? getReleaseIdFromReleaseDocumentId(archivedScheduledDraft._id)
      : undefined)

  if (!releaseId) return null

  const release = archivedReleases.find(
    (item) => getReleaseIdFromReleaseDocumentId(item._id) === releaseId,
  )
  const description =
    release?.state === 'published'
      ? 'banners.published-release.description'
      : release && isCardinalityOneRelease(release)
        ? 'banners.archived-scheduled-draft.description'
        : 'banners.archived-release.description'

  const handleGoBack = () => {
    setParams({
      ...params,
      rev: params?.historyEvent || undefined,
      since: undefined,
      historyVersion: undefined,
      scheduledDraft: undefined,
    })
  }

  return {
    tone: 'caution',
    content: (
      <Text size={1} as="div" trim={true} tone="caution">
        <ReleaseTitle
          title={release?.metadata.title}
          fallback={tCore('release.placeholder-untitled-release')}
        >
          {({displayTitle}) => (
            <Translate
              t={t}
              i18nKey={description}
              values={{
                title: displayTitle,
              }}
              components={{VersionBadge}}
              componentProps={{release}}
            />
          )}
        </ReleaseTitle>
      </Text>
    ),
    action: params?.archivedRelease
      ? undefined
      : {
          text: 'Go back to published version',
          onClick: handleGoBack,
        },
  }
}
