import {Spinner} from '@astryxdesign/core/Spinner'

import {getReleaseIdFromReleaseDocumentId} from '../../../util/getReleaseIdFromReleaseDocumentId'
import {useReleaseDocuments} from '../../detail/useReleaseDocuments'
import {ValidationProgressIndicator} from '../../detail/ValidationProgressIndicator'

export function ReleaseColumnValidationLoading({releaseId}: {releaseId: string}) {
  const rId = getReleaseIdFromReleaseDocumentId(releaseId)
  const {results: documents, loading} = useReleaseDocuments(rId)

  return loading ? (
    <Spinner shade="subtle" size="sm" />
  ) : (
    <ValidationProgressIndicator layout="minimal" documents={documents} />
  )
}
