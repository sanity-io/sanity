import {type ReactNode} from 'react'
import {usePerspective} from 'sanity'
import {useRouter} from 'sanity/router'

import {getDefaultVariant} from '../../../core/perspective/getDefaultVariant'
import {PerspectiveProvider} from '../../../core/perspective/PerspectiveProvider'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {getPublishedId} from '../../../core/util/draftUtils'
import {usePaneRouter} from '../../components/paneRouter/usePaneRouter'
import {getScheduledDraftForLane} from './getScheduledDraftForLane'

/**
 * @internal
 * Exposes cardinality one releases as selectedPerspective through PerspectiveContext.
 * A scheduled draft of another variant than the selected one is ignored: the selected variant wins.
 */
export function DocumentPerspectiveProvider({
  children,
  documentId,
}: {
  children: ReactNode
  documentId: string
}) {
  const {excludedPerspectives, selectedVariantNames, selectedVariants} = usePerspective()
  const router = useRouter()
  const {params} = usePaneRouter()
  const selectedVariantName =
    typeof router.stickyParams.variant === 'string' ? router.stickyParams.variant : undefined

  const {versions, loading: versionsLoading} = useDocumentVersions({
    documentId: getPublishedId(documentId),
  })
  const variantRequested = Boolean(getDefaultVariant(selectedVariantNames))
  const scheduledDraft = getScheduledDraftForLane({
    scheduledDraft: params?.scheduledDraft,
    versions,
    versionsLoading,
    variantRequested,
    variantId: variantRequested ? getDefaultVariant(selectedVariants)?._id : undefined,
  })

  if (scheduledDraft) {
    return (
      <PerspectiveProvider
        selectedPerspectiveName={scheduledDraft}
        selectedVariantName={selectedVariantName}
        excludedPerspectives={excludedPerspectives}
      >
        {children}
      </PerspectiveProvider>
    )
  }
  return children
}
