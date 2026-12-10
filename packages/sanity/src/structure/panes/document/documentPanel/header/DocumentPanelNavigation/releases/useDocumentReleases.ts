import {type ReleaseDocument} from '@sanity/client'
import {useMemo} from 'react'
import {usePerspective, useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useDocumentVersions} from '../../../../../../../core/releases/hooks/useDocumentVersions'
import {isReleaseDocument} from '../../../../../../../core/releases/store/types'
import {useActiveReleases} from '../../../../../../../core/releases/store/useActiveReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {useReleasesToolAvailable} from '../../../../../../../core/schedules/hooks/useReleasesToolAvailable'
import {getPublishedId} from '../../../../../../../core/util/draftUtils'
import {isCardinalityOneRelease} from '../../../../../../../core/util/releaseUtils'
import {DEFAULT_VARIANT_TYPE_KEY} from '../../../../../../../core/variants/util/variantType'
import {useDocumentPane} from '../../../../useDocumentPane'
import {getNavigationBadges} from '../badges/getNavigationBadges'
import {useSelectedVariant} from '../variants/useSelectedVariant'

/** @internal */
export interface DocumentReleases {
  /** Releases are enabled, the releases tool is available and at least one release exists. */
  available: boolean
  /** How many releases the selected variant of the document has a version in, before filtering. */
  documentReleaseCount: number
  /** The releases the selected variant has a version in that match the filter. */
  documentReleases: ReleaseDocument[]
  /** The other releases that match the filter. */
  otherReleases: ReleaseDocument[]
  /** The release the studio is working in, when it is one these menus list. */
  selectedRelease: ReleaseDocument | undefined
  selectedReleaseId: string | undefined
}

/**
 * The releases the document navigation menus list: the releases the selected variant of the
 * document (Default when none is selected) has a version in, and the other releases, both
 * filtered by title. Scheduled drafts have their own flow and are left out.
 *
 * @internal
 */
export function useDocumentReleases(filterQuery: string): DocumentReleases {
  const {t: tStudio} = useTranslation()
  const isReleasesEnabled = Boolean(useWorkspace().releases?.enabled)
  const isReleasesToolAvailable = useReleasesToolAvailable()
  const {documentId} = useDocumentPane()
  const {versions} = useDocumentVersions({documentId: getPublishedId(documentId)})
  const {data: activeReleases} = useActiveReleases()
  const {selectedPerspective, selectedReleaseId} = usePerspective()
  const selectedVariant = useSelectedVariant(DEFAULT_VARIANT_TYPE_KEY)

  // Scheduled drafts have their own flow, and the navbar releases menu leaves them out too.
  const releases = useMemo(
    () => activeReleases.filter((release) => !isCardinalityOneRelease(release)),
    [activeReleases],
  )
  const variantId = selectedVariant?._id
  const documentReleaseIds = useMemo(
    () => new Set(getNavigationBadges({versions, variantId}).releaseIds),
    [variantId, versions],
  )
  const documentReleaseCount = useMemo(
    () =>
      releases.filter((release) =>
        documentReleaseIds.has(getReleaseIdFromReleaseDocumentId(release._id)),
      ).length,
    [documentReleaseIds, releases],
  )

  const untitledRelease = tStudio('release.placeholder-untitled-release')
  const {documentReleases, otherReleases} = useMemo(() => {
    const query = filterQuery.trim().toLowerCase()
    const inDocument: ReleaseDocument[] = []
    const others: ReleaseDocument[] = []
    for (const release of releases) {
      const title = release.metadata.title || untitledRelease
      if (query && !title.toLowerCase().includes(query)) continue
      if (documentReleaseIds.has(getReleaseIdFromReleaseDocumentId(release._id))) {
        inDocument.push(release)
      } else {
        others.push(release)
      }
    }
    return {documentReleases: inDocument, otherReleases: others}
  }, [documentReleaseIds, filterQuery, releases, untitledRelease])

  const selectedRelease =
    isReleaseDocument(selectedPerspective) && !isCardinalityOneRelease(selectedPerspective)
      ? selectedPerspective
      : undefined

  return {
    available: isReleasesEnabled && isReleasesToolAvailable && releases.length > 0,
    documentReleaseCount,
    documentReleases,
    otherReleases,
    selectedRelease,
    selectedReleaseId,
  }
}
