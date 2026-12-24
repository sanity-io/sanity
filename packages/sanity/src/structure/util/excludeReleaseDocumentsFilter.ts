import {getReleaseDocumentIdFromReleaseId} from '../../core/releases/util/getReleaseDocumentIdFromReleaseId'

export const EXCLUDE_RELEASE_DOCUMENTS_FILTER = `!(_id in path("${getReleaseDocumentIdFromReleaseId('*')}"))`
