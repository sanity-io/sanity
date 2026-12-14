import {type ReactNode} from 'react'
import {usePerspective, useWorkspace} from 'sanity'

import {PerspectiveProvider} from '../../../core/perspective/PerspectiveProvider'
import {usePaneVariant} from './usePaneVariant'
import {useScheduledDraftParam} from './useScheduledDraftParam'

/**
 * @internal
 * Exposes cardinality one releases as selectedPerspective through PerspectiveContext.
 * A scheduled draft of another variant than the selected one is ignored: the selected variant wins.
 *
 * With variants on, also exposes the pane's own variant (see `usePaneVariant`): the navbar's, or the
 * one picked in this pane. The pane then always has its own provider, so the tree keeps its shape
 * when the pane picks a variant of its own or follows the navbar again: a change of shape would
 * remount the form.
 */
export function DocumentPerspectiveProvider({
  children,
  documentId,
}: {
  children: ReactNode
  documentId: string
}) {
  const {excludedPerspectives, selectedPerspectiveName} = usePerspective()
  const variantsEnabled = useWorkspace().beta?.variants?.enabled === true
  const {variant: selectedVariantName} = usePaneVariant(true)

  const scheduledDraft = useScheduledDraftParam(documentId)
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
  if (variantsEnabled) {
    return (
      <PerspectiveProvider
        selectedPerspectiveName={selectedPerspectiveName}
        selectedVariantName={selectedVariantName}
        excludedPerspectives={excludedPerspectives}
      >
        {children}
      </PerspectiveProvider>
    )
  }
  return children
}
