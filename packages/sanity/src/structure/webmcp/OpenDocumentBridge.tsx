import {type Path} from '@sanity/types'
import {toString} from '@sanity/util/paths'
import {use, useEffect, useRef} from 'react'
import {usePerspective} from 'sanity'
import {WebMcpRuntimeContext} from 'sanity/_singletons'

import {getDefaultVariant} from '../../core/perspective/getDefaultVariant'
import {useDocumentPane} from '../panes/document/useDocumentPane'

/**
 * Registers the document of a visible pane in the runtime's `openDocuments`, so that agents can see
 * what is open. A pane in a hidden `<Activity>` runs its cleanups, so it leaves the list by itself.
 *
 * @internal
 */
export const OpenDocumentBridge = () => {
  const runtime = use(WebMcpRuntimeContext)
  const {documentId, documentType, focusPath} = useDocumentPane()
  const {bundle: version, selectedVariantNames} = usePerspective()
  const variant = getDefaultVariant(selectedVariantNames) ?? null
  const lastFocusPathRef = useRef<Path>([])

  // The form clears the path on blur, but "this field" still means the one the user was in
  useEffect(() => {
    if (focusPath.length > 0) lastFocusPathRef.current = focusPath
  }, [focusPath])

  useEffect(
    () =>
      runtime?.openDocuments.register({
        documentId,
        documentType,
        version,
        variant,
        getFocusPath: () =>
          lastFocusPathRef.current.length > 0 ? toString(lastFocusPathRef.current) : null,
        listActions: () => [],
        requestAction: () => ({
          status: 'blocked',
          code: 'ACTION_NOT_FOUND',
          message: 'The actions of this document are not available to agents yet.',
        }),
      }),
    [runtime, documentId, documentType, version, variant],
  )

  return null
}
