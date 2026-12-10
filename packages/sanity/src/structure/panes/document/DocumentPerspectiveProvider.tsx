import {type ReactNode} from 'react'
import {usePerspective, useWorkspace} from 'sanity'
import {useRouter} from 'sanity/router'

import {PerspectiveProvider} from '../../../core/perspective/PerspectiveProvider'
import {usePaneAddress} from './usePaneAddress'
import {useScheduledDraftParam} from './useScheduledDraftParam'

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
  const {excludedPerspectives, selectedPerspectiveName} = usePerspective()
  const variantsOn = useWorkspace().beta?.variants?.enabled === true
  const router = useRouter()
  const selectedVariantName =
    typeof router.stickyParams.variant === 'string' ? router.stickyParams.variant : undefined

  const scheduledDraft = useScheduledDraftParam(documentId)
  // TOOLING BRANCH ONLY: a pane with its own perspective (pane params, see usePaneAddress). Scheduled drafts stay first.
  const pane = usePaneAddress(true)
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
  // With variants on, the pane always has its own provider, holding either its local address or the global one, so
  // the tree keeps its shape when the pane goes local or follows again (a shape change would remount the form).
  if (variantsOn) {
    const local = pane.local
    return (
      <PerspectiveProvider
        selectedPerspectiveName={
          local
            ? ((pane.address.perspective ?? undefined) as typeof selectedPerspectiveName)
            : selectedPerspectiveName
        }
        selectedVariantName={local ? (pane.address.variant ?? undefined) : selectedVariantName}
        excludedPerspectives={local ? pane.address.excluded : excludedPerspectives}
      >
        {children}
      </PerspectiveProvider>
    )
  }
  return children
}
