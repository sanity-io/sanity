import {memo, startTransition, useEffect, useMemo, useState} from 'react'
import {type SanityDocument, usePerspective} from 'sanity'

import {useEditState} from '../../core/hooks/useEditState'
import {getTargetScopeId, useTargetDocumentState} from '../../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../../core/perspective/getDefaultVariant'
import {getPublishedId} from '../../core/util/draftUtils'
import {type ConnectionStatus, type VisualEditingConnection} from '../types'

export interface PostMessageRefreshMutationsProps {
  id: string
  type: string
  comlink: VisualEditingConnection
  previewKitConnection: ConnectionStatus
  loadersConnection: ConnectionStatus
}

function PostMessageRefreshMutations(props: PostMessageRefreshMutationsProps): React.ReactNode {
  const {comlink, type, previewKitConnection, loadersConnection} = props
  const id = useMemo(() => getPublishedId(props.id), [props.id])
  const {selectedReleaseId, selectedVariantNames} = usePerspective()
  const isVariantSelected = getDefaultVariant(selectedVariantNames) !== undefined
  const targetDocumentState = useTargetDocumentState(id)
  const scopeId = isVariantSelected ? getTargetScopeId(targetDocumentState) : selectedReleaseId
  const {draft, published, ready, version} = useEditState(id, type, 'low', scopeId)
  const livePreviewEnabled =
    previewKitConnection === 'connected' || loadersConnection === 'connected'

  if (isVariantSelected && targetDocumentState.status === 'resolving') {
    return null
  }

  if ((ready && (draft || version)) || published) {
    return (
      <PostMessageRefreshMutationsInner
        key={id}
        comlink={comlink}
        draft={draft}
        livePreviewEnabled={livePreviewEnabled}
        published={published}
        version={version}
      />
    )
  }

  return null
}

interface PostMessageRefreshMutationsInnerProps extends Pick<
  PostMessageRefreshMutationsProps,
  'comlink'
> {
  livePreviewEnabled: boolean
  draft: SanityDocument | null
  published: SanityDocument | null
  version: SanityDocument | null
}
function PostMessageRefreshMutationsInner(props: PostMessageRefreshMutationsInnerProps) {
  const {comlink, draft, published, livePreviewEnabled, version} = props
  const [prevDraft, setPrevDraft] = useState(draft)
  const [prevPublished, setPrevPublished] = useState(published)
  const [prevVersion, setPrevVersion] = useState(version)

  useEffect(() => {
    if (prevVersion?._rev !== version?._rev) {
      startTransition(() => setPrevVersion(version))
      if (version) {
        comlink?.post('presentation/refresh', {
          source: 'mutation',
          // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
          livePreviewEnabled,
          document: parseDocument(version),
        })
      }
    }
    if (prevDraft?._rev !== draft?._rev) {
      startTransition(() => setPrevDraft(draft))
      if (draft) {
        comlink?.post('presentation/refresh', {
          source: 'mutation',
          // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
          livePreviewEnabled,
          document: parseDocument(draft),
        })
      }
    }
    if (prevPublished?._rev !== published?._rev) {
      startTransition(() => setPrevPublished(published))
      if (published) {
        comlink?.post('presentation/refresh', {
          source: 'mutation',
          // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
          livePreviewEnabled,
          document: parseDocument(published),
        })
      }
    }
  }, [
    comlink,
    draft,
    livePreviewEnabled,
    prevDraft?._rev,
    prevPublished?._rev,
    published,
    prevVersion?._rev,
    version,
  ])

  return null
}

function parseDocument(document: SanityDocument & {slug?: {current?: string | null}}): {
  _id: string
  _type: string
  _rev: string
  slug?: {current?: string | null}
} {
  const {_id, _type, _rev, slug} = document
  return {_id, _type, _rev, slug}
}

export default memo(PostMessageRefreshMutations)
