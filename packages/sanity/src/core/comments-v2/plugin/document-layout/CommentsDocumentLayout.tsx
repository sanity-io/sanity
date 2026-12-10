import {use} from 'react'
import {CommentsEnabledContext, DocumentPaneContext} from 'sanity/_singletons'

import {type DocumentLayoutProps} from '../../../config/types'
import {getDefaultVariant} from '../../../perspective/getDefaultVariant'
import {usePerspective} from '../../../perspective/usePerspective'
import {getDraftId, getPublishedId, getVersionId} from '../../../util/draftUtils'
import {CommentsAuthoringPathProvider} from '../../context/authoring-path/CommentsAuthoringPathProvider'
import {CommentsProvider} from '../../context/comments/CommentsProvider'
import {CommentsEnabledProvider} from '../../context/enabled/CommentsEnabledProvider'
import {CommentsSelectedPathProvider} from '../../context/selected-path/CommentsSelectedPathProvider'
import {
  type CommentsDocumentPane,
  useDocumentPaneComments,
} from '../../hooks/useDocumentPaneComments'

export default function CommentsDocumentLayout(props: DocumentLayoutProps) {
  const {documentId, documentType} = props
  const documentPane = use(DocumentPaneContext)
  const parentEnabled = use(CommentsEnabledContext)

  // Comments open in the document pane's inspector and target the document it edits, so where no
  // document pane is mounted the document renders without them. Neither do they where an ancestor
  // turned comments off, such as the diff view's panes, which render inside the document pane of
  // the document they compare: no comments provider mounts there, so nothing loads for comments.
  if (!documentPane || parentEnabled === false) {
    return props.renderDefault(props)
  }

  return (
    <CommentsEnabledProvider groupId={documentId} documentType={documentType}>
      <CommentsDocumentLayoutInner layoutProps={props} documentPane={documentPane} />
    </CommentsEnabledProvider>
  )
}

function CommentsDocumentLayoutInner(props: {
  layoutProps: DocumentLayoutProps
  documentPane: CommentsDocumentPane
}) {
  const {layoutProps, documentPane} = props
  const {documentId, documentType} = layoutProps
  const enabled = use(CommentsEnabledContext)
  const {selectedPerspectiveName, selectedReleaseId, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const documentPaneComments = useDocumentPaneComments({documentId, documentType, documentPane})

  if (!enabled) {
    return layoutProps.renderDefault(layoutProps)
  }

  // The comment target follows the selected perspective rather than whichever document happens to
  // exist. Drafts / published / release version ids are deterministic from the published id
  // (`drafts.<id>`, `<id>`, `versions.<releaseId>.<id>`), so we can target them before that
  // document exists — same as commenting on a draft that has not been created yet.
  // Variant scope ids are opaque and server-assigned, so we take the resolved `value._id` and
  // rely on the provider to treat a non-version id in a variant perspective as not ready.
  const {value} = documentPane
  let versionId: string
  // Variant before release: when both sticky params are set the document on screen is the
  // variant-scoped version (opaque id), not `versions.<releaseId>.<id>`.
  if (selectedVariantName) {
    versionId = value._id
  } else if (selectedReleaseId) {
    versionId = getVersionId(value._id, selectedReleaseId)
  } else if (selectedPerspectiveName === 'published') {
    versionId = getPublishedId(value._id)
  } else {
    versionId = getDraftId(value._id)
  }

  return (
    <CommentsProvider
      {...documentPaneComments}
      groupId={documentId}
      versionId={versionId}
      documentType={documentType}
      sortOrder="desc"
      type="field"
    >
      <CommentsSelectedPathProvider>
        <CommentsAuthoringPathProvider>
          {layoutProps.renderDefault(layoutProps)}
        </CommentsAuthoringPathProvider>
      </CommentsSelectedPathProvider>
    </CommentsProvider>
  )
}
