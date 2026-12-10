import {type ContextType, use, useCallback, useLayoutEffect, useMemo, useRef} from 'react'
import {
  CommentsEnabledContext,
  DocumentPaneContext,
  PaneRouterContext,
  RouterContext,
} from 'sanity/_singletons'

import {type DocumentLayoutProps} from '../../../config/types'
import {getDefaultVariant} from '../../../perspective/getDefaultVariant'
import {usePerspective} from '../../../perspective/usePerspective'
import {isReleaseDocument} from '../../../releases/store/types'
import {getDraftId, getPublishedId, getVersionId} from '../../../util/draftUtils'
import {isCardinalityOneRelease} from '../../../util/releaseUtils'
import {encodeVariantLinkParam} from '../../../variants/util/variantSelection'
import {COMMENTS_INSPECTOR_NAME} from '../../constants'
import {CommentsAuthoringPathProvider} from '../../context/authoring-path/CommentsAuthoringPathProvider'
import {CommentsProvider} from '../../context/comments/CommentsProvider'
import {CommentsEnabledProvider} from '../../context/enabled/CommentsEnabledProvider'
import {CommentsSelectedPathProvider} from '../../context/selected-path/CommentsSelectedPathProvider'

type DocumentPane = NonNullable<ContextType<typeof DocumentPaneContext>>

export default function CommentsDocumentLayout(props: DocumentLayoutProps) {
  const {documentId, documentType} = props
  const documentPane = use(DocumentPaneContext)

  // Comments open in the document pane's inspector and target the document it edits, so where no
  // document pane is mounted the document renders without them.
  if (!documentPane) {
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
  documentPane: DocumentPane
}) {
  const {layoutProps, documentPane} = props
  const {documentId, documentType} = layoutProps
  const {connectionState, onPathOpen, inspector, openInspector, value} = documentPane
  const enabled = use(CommentsEnabledContext)
  const {selectedPerspectiveName, selectedPerspective, selectedReleaseId, selectedVariantNames} =
    usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const {params, setParams} = use(PaneRouterContext)
  const resolveIntentLink = use(RouterContext)?.resolveIntentLink

  const selectedCommentId = params?.comment
  const scheduledDraft =
    selectedReleaseId &&
    isReleaseDocument(selectedPerspective) &&
    isCardinalityOneRelease(selectedPerspective)
      ? selectedReleaseId
      : undefined
  const paramsRef = useRef(params)

  useLayoutEffect(() => {
    paramsRef.current = params
  }, [params])

  const getCommentLink = useMemo(() => {
    if (!resolveIntentLink) return undefined

    return (commentId: string) => {
      const searchParams: [string, string][] =
        selectedReleaseId && !scheduledDraft ? [['perspective', selectedReleaseId]] : []

      if (selectedVariantName) {
        searchParams.push(['variant', encodeVariantLinkParam(selectedVariantName)])
      }

      const intentLink = resolveIntentLink(
        'edit',
        {
          id: documentId,
          type: documentType,
          inspect: COMMENTS_INSPECTOR_NAME,
          comment: commentId,
          ...(scheduledDraft ? {scheduledDraft} : {}),
        },
        searchParams,
      )
      return `${window.location.origin}${intentLink}`
    }
  }, [
    documentId,
    documentType,
    resolveIntentLink,
    scheduledDraft,
    selectedReleaseId,
    selectedVariantName,
  ])

  const handleClearSelectedComment = useCallback(() => {
    // Outside a pane router there is no `comment` param to clear, and the default
    // `PaneRouterContext` value throws from `setParams`.
    if (!paramsRef.current?.comment) return

    setParams({...paramsRef.current, comment: undefined})
  }, [setParams])

  const handleOpenCommentsInspector = useCallback(() => {
    if (inspector?.name === COMMENTS_INSPECTOR_NAME) return

    openInspector(COMMENTS_INSPECTOR_NAME)
  }, [inspector?.name, openInspector])

  if (!enabled) {
    return layoutProps.renderDefault(layoutProps)
  }

  // The comment target follows the selected perspective rather than whichever document happens to
  // exist. Drafts / published / release version ids are deterministic from the published id
  // (`drafts.<id>`, `<id>`, `versions.<releaseId>.<id>`), so we can target them before that
  // document exists — same as commenting on a draft that has not been created yet.
  // Variant scope ids are opaque and server-assigned, so we take the resolved `value._id` and
  // rely on the provider to treat a non-version id in a variant perspective as not ready.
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
      groupId={documentId}
      versionId={versionId}
      documentType={documentType}
      getCommentLink={getCommentLink}
      isCommentsOpen={inspector?.name === COMMENTS_INSPECTOR_NAME}
      isConnecting={connectionState === 'connecting'}
      onClearSelectedComment={handleClearSelectedComment}
      onCommentsOpen={handleOpenCommentsInspector}
      onPathOpen={onPathOpen}
      selectedCommentId={selectedCommentId}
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
