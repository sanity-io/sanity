import {useCallback, useLayoutEffect, useRef} from 'react'
import {usePerspective, useWorkspace} from 'sanity'
import {useRouter} from 'sanity/router'

import {COMMENTS_INSPECTOR_NAME} from '../../../../core/comments-v2/constants'
import {CommentsProvider} from '../../../../core/comments-v2/context/comments/CommentsProvider'
import {CommentsEnabledProvider} from '../../../../core/comments-v2/context/enabled/CommentsEnabledProvider'
import {useCommentsEnabled} from '../../../../core/comments-v2/hooks/useCommentsEnabled'
import {getDefaultVariant} from '../../../../core/perspective/getDefaultVariant'
import {isReleaseDocument} from '../../../../core/releases/store/types'
import {getDraftId, getPublishedId, getVersionId} from '../../../../core/util/draftUtils'
import {isCardinalityOneRelease} from '../../../../core/util/releaseUtils'
import {encodeVariantLinkParam} from '../../../../core/variants/util/variantSelection'
import {usePaneRouter} from '../../../components/paneRouter/usePaneRouter'
import {useDocumentPane} from '../useDocumentPane'

interface CommentsWrapperProps {
  children: React.ReactNode
  documentId: string
  documentType: string
}

/**
 * @internal
 * A wrapper that conditionally wraps the document layout in a comments provider
 * if the feature is enabled for the project and the current document.
 */
export function CommentsWrapper(props: CommentsWrapperProps) {
  const {children, documentId, documentType} = props

  const {comments} = useWorkspace()

  // The legacy comments plugin mounts its providers in its own document layout.
  if (comments.legacy) {
    return <>{children}</>
  }

  return (
    <CommentsEnabledProvider groupId={documentId} documentType={documentType}>
      <CommentsProviderWrapper documentId={documentId} documentType={documentType}>
        {children}
      </CommentsProviderWrapper>
    </CommentsEnabledProvider>
  )
}

function CommentsProviderWrapper(props: CommentsWrapperProps) {
  const {children, documentId, documentType} = props

  const enabled = useCommentsEnabled()
  const {connectionState, onPathOpen, inspector, openInspector, value} = useDocumentPane()
  const perspective = usePerspective()
  const {selectedPerspectiveName, selectedPerspective, selectedReleaseId, selectedVariantNames} =
    perspective
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const {params, setParams} = usePaneRouter()
  const {resolveIntentLink} = useRouter()

  const selectedCommentId = params?.comment
  const scheduledDraft =
    selectedPerspective &&
    selectedReleaseId &&
    isReleaseDocument(selectedPerspective) &&
    isCardinalityOneRelease(selectedPerspective)
      ? selectedReleaseId
      : undefined
  const paramsRef = useRef(params)

  useLayoutEffect(() => {
    paramsRef.current = params
  }, [params])

  const getCommentLink = useCallback(
    (commentId: string) => {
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
    },
    [
      documentId,
      documentType,
      resolveIntentLink,
      scheduledDraft,
      selectedReleaseId,
      selectedVariantName,
    ],
  )

  const handleClearSelectedComment = useCallback(() => {
    setParams({...paramsRef.current, comment: undefined})
  }, [setParams])

  const handleOpenCommentsInspector = useCallback(() => {
    if (inspector?.name === COMMENTS_INSPECTOR_NAME) return

    openInspector(COMMENTS_INSPECTOR_NAME)
  }, [inspector?.name, openInspector])

  // If comments are not enabled, render the default document layout
  if (!enabled) {
    return <>{children}</>
  }

  const sharedProps = {
    documentId,
    documentType,
    getCommentLink,
    isCommentsOpen: inspector?.name === COMMENTS_INSPECTOR_NAME,
    isConnecting: connectionState === 'connecting',
    onClearSelectedComment: handleClearSelectedComment,
    onCommentsOpen: handleOpenCommentsInspector,
    onPathOpen,
    selectedCommentId,
    sortOrder: 'desc' as const,
    type: 'field' as const,
  }

  // The comment target follows the selected perspective rather than whichever document happens to
  // exist. Drafts / published / release version ids are deterministic from the published id
  // (`drafts.<id>`, `<id>`, `versions.<releaseId>.<id>`), so we can target them before that
  // document exists — same as commenting on a draft that has not been created yet.
  // Variant scope ids are opaque and server-assigned, so we take the resolved `value._id` and
  // rely on the provider to treat a non-version id in a variant perspective as not ready.
  let versionId: string
  // Variant before release: when both sticky params are set the document on
  // screen is the variant-scoped version (opaque id), not
  // `versions.<releaseId>.<id>`.
  if (selectedVariantName) {
    versionId = value._id
  } else if (selectedReleaseId) {
    versionId = getVersionId(value._id, selectedReleaseId)
  } else if (selectedPerspectiveName === 'published') {
    versionId = getPublishedId(value._id)
  } else {
    versionId = getDraftId(value._id)
  }

  const {documentId: groupId, ...v2SharedProps} = sharedProps

  return (
    <CommentsProvider {...v2SharedProps} groupId={groupId} versionId={versionId}>
      {children}
    </CommentsProvider>
  )
}
