import {memo, type ReactNode, use, useMemo} from 'react'
import {CommentsEnabledContext} from 'sanity/_singletons'

import {useWorkspace} from '../../../studio/workspace'
import {getPublishedId} from '../../../util/draftUtils'

interface CommentsEnabledProviderProps {
  children: ReactNode
  documentId: string
  documentType: string
}

/**
 * Resolves whether comments are enabled for the document from the workspace's
 * `document.comments.enabled` config, unless an ancestor already turned comments off, which wins.
 * Synchronous: the plan check only decides the mode, which
 * `useCommentsMode()` hands out as a promise from the plugin's `CommentsModePromiseContext`.
 *
 * @beta
 * @hidden
 */
export const CommentsEnabledProvider = memo(function CommentsEnabledProvider(
  props: CommentsEnabledProviderProps,
) {
  const {children, documentId, documentType} = props
  const {enabled} = useWorkspace().document.comments
  const enabledFromConfig = useMemo(
    () => enabled({documentType, documentId: getPublishedId(documentId)}),
    [documentId, documentType, enabled],
  )

  const parentEnabled = use(CommentsEnabledContext)

  return (
    <CommentsEnabledContext value={parentEnabled !== false && enabledFromConfig}>
      {children}
    </CommentsEnabledContext>
  )
})
