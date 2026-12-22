import {use} from 'react'
import {CommentsEnabledContext, DocumentPaneContext} from 'sanity/_singletons'

import {
  type CommentsDocumentPane,
  useDocumentPaneComments,
} from '../../../comments-v2/hooks/useDocumentPaneComments'
import {type DocumentLayoutProps} from '../../../config/types'
import {getTargetScopeId} from '../../../hooks/useTargetDocumentState'
import {CommentsAuthoringPathProvider} from '../../context/authoring-path/CommentsAuthoringPathProvider'
import {CommentsProvider} from '../../context/comments/CommentsProvider'
import {CommentsEnabledProvider} from '../../context/enabled/CommentsEnabledProvider'
import {CommentsSelectedPathProvider} from '../../context/selected-path/CommentsSelectedPathProvider'
import {useCommentsEnabled} from '../../hooks/useCommentsEnabled'

export default function CommentsDocumentLayout(props: DocumentLayoutProps) {
  const {documentId, documentType} = props
  const documentPane = use(DocumentPaneContext)

  // An ancestor that turns comments off, like the diff view, keeps the providers from mounting.
  if (use(CommentsEnabledContext) === false) {
    return props.renderDefault(props)
  }
  // Comments open in the document pane's inspector and target the document it edits, so where no
  // document pane is mounted the document renders without them.
  if (!documentPane) {
    return props.renderDefault(props)
  }

  return (
    <CommentsEnabledProvider documentId={documentId} documentType={documentType}>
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
  const enabled = useCommentsEnabled()
  const documentPaneComments = useDocumentPaneComments({documentId, documentType, documentPane})

  if (!enabled) {
    return layoutProps.renderDefault(layoutProps)
  }

  return (
    <CommentsProvider
      {...documentPaneComments}
      documentId={documentId}
      documentType={documentType}
      // The scope of the document targeted by the selected perspective (undefined when the target
      // is still resolving or the draft/published pair applies).
      releaseId={getTargetScopeId(documentPane.targetDocumentState)}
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
