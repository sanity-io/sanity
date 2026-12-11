import {type ContextType, use, useCallback, useLayoutEffect, useMemo, useRef} from 'react'
import {type DocumentPaneContext, PaneRouterContext, RouterContext} from 'sanity/_singletons'

import {getDefaultVariant} from '../../perspective/getDefaultVariant'
import {usePerspective} from '../../perspective/usePerspective'
import {isReleaseDocument} from '../../releases/store/types'
import {isCardinalityOneRelease} from '../../util/releaseUtils'
import {encodeVariantLinkParam} from '../../variants/util/variantSelection'
import {COMMENTS_INSPECTOR_NAME} from '../constants'
import {type CommentsProviderProps} from '../context/comments/CommentsProvider'

/** @internal */
export type CommentsDocumentPane = NonNullable<ContextType<typeof DocumentPaneContext>>

/** @internal */
export type DocumentPaneCommentsProps = Pick<
  CommentsProviderProps,
  | 'getCommentLink'
  | 'isCommentsOpen'
  | 'isConnecting'
  | 'onClearSelectedComment'
  | 'onCommentsOpen'
  | 'onPathOpen'
  | 'selectedCommentId'
>

/**
 * The `CommentsProvider` props that connect comments to the document pane: the selected comment
 * from the pane params, the comments inspector, and links to a comment. Shared by the document
 * layouts of the legacy and v2 comments plugins, which differ only in the document they target.
 *
 * Without a router there is no comment link, and without a pane router there is no selected
 * comment to read or clear.
 *
 * @internal
 */
export function useDocumentPaneComments(options: {
  documentId: string
  documentType: string
  documentPane: CommentsDocumentPane
}): DocumentPaneCommentsProps {
  const {documentId, documentType, documentPane} = options
  const {connectionState, onPathOpen, inspector, openInspector} = documentPane
  const {selectedPerspective, selectedReleaseId, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const {params, setParams} = use(PaneRouterContext)
  const resolveIntentLink = use(RouterContext)?.resolveIntentLink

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

  return {
    getCommentLink,
    isCommentsOpen: inspector?.name === COMMENTS_INSPECTOR_NAME,
    isConnecting: connectionState === 'connecting',
    onClearSelectedComment: handleClearSelectedComment,
    onCommentsOpen: handleOpenCommentsInspector,
    onPathOpen,
    selectedCommentId: params?.comment,
  }
}
