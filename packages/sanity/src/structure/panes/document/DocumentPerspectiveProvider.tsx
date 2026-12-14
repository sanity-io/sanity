import {type ReactNode} from 'react'
import {usePerspective, useWorkspace} from 'sanity'
import {PaneSetVariantContext} from 'sanity/_singletons'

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
 * remount the form. Variant picks made anywhere inside the pane (the document inventory, the version
 * menus, banners) go to the pane through `PaneSetVariantContext`.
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
  const {variant: selectedVariantName, setVariant} = usePaneVariant(true)

  const scheduledDraft = useScheduledDraftParam(documentId)
  if (scheduledDraft) {
    return (
      <PerspectiveProvider
        selectedPerspectiveName={scheduledDraft}
        selectedVariantName={selectedVariantName}
        excludedPerspectives={excludedPerspectives}
      >
        <PaneSetVariantContext.Provider value={variantsEnabled ? setVariant : null}>
          {children}
        </PaneSetVariantContext.Provider>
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
        <PaneSetVariantContext.Provider value={variantsEnabled ? setVariant : null}>
          {children}
        </PaneSetVariantContext.Provider>
      </PerspectiveProvider>
    )
  }
  return children
}
