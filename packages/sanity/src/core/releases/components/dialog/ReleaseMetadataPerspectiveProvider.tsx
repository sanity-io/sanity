import {type ReactNode, useMemo} from 'react'
import {PerspectiveContext} from 'sanity/_singletons'

import {PerspectiveProvider} from '../../../perspective/PerspectiveProvider'
import {type PerspectiveContextValue, type ReleaseId} from '../../../perspective/types'
import {usePerspective} from '../../../perspective/usePerspective'
import {useActiveReleases} from '../../store/useActiveReleases'
import {PUBLISHED} from '../../util/const'
import {getReleaseIdFromReleaseDocumentId} from '../../util/getReleaseIdFromReleaseDocumentId'

/** Content Lake rejects a query with more perspectives than this. */
const MAX_PERSPECTIVES = 200

interface ReleaseMetadataPerspectiveProviderProps {
  /** The release being edited. Leave out for one that doesn't exist yet. */
  releaseId?: ReleaseId
  children: ReactNode
}

function AllVersionsPerspective({children}: {children: ReactNode}) {
  const perspective = usePerspective()
  const {data: releases} = useActiveReleases()

  const value = useMemo((): PerspectiveContextValue => {
    const releaseIds = releases.map((release) => getReleaseIdFromReleaseDocumentId(release._id))
    const perspectiveStack = [
      ...new Set([...perspective.perspectiveStack, PUBLISHED, ...releaseIds]),
    ].slice(0, MAX_PERSPECTIVES)
    return {...perspective, perspectiveStack}
  }, [perspective, releases])

  return <PerspectiveContext.Provider value={value}>{children}</PerspectiveContext.Provider>
}

/**
 * Lets a reference in release metadata point at a document that is only a draft or only in a
 * release, whichever perspective the studio is in. The document shows as it is in the release being
 * edited. Releases outside its perspective come last, after published, so they only add documents
 * that would be missing.
 */
export function ReleaseMetadataPerspectiveProvider({
  releaseId,
  children,
}: ReleaseMetadataPerspectiveProviderProps): React.JSX.Element {
  const {selectedVariantNames} = usePerspective()
  return (
    <PerspectiveProvider
      selectedPerspectiveName={releaseId}
      selectedVariantName={selectedVariantNames[0]}
    >
      <AllVersionsPerspective>{children}</AllVersionsPerspective>
    </PerspectiveProvider>
  )
}
