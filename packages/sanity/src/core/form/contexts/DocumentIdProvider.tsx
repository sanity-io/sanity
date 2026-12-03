import {type ReactNode, use, useMemo} from 'react'
import {DocumentIdContext} from 'sanity/_singletons'

import {getPublishedId} from '../../util/draftUtils'

export function DocumentIdProvider(props: {id: string; children: ReactNode}) {
  const value = useMemo(() => ({id: props.id}), [props.id])
  return <DocumentIdContext.Provider value={value}>{props.children}</DocumentIdContext.Provider>
}

function useGivenDocumentId(): string {
  const ctx = use(DocumentIdContext)
  if (!ctx) {
    throw new Error('useDocumentId must be used within a DocumentIdProvider')
  }
  return ctx.id
}

/**
 * The published id of the document the form edits, or of the form's own id while the document has
 * no `_id` yet. Never empty: every form host gives the form an id.
 *
 * @internal
 */
export function usePublishedId(): string {
  return getPublishedId(useGivenDocumentId())
}
