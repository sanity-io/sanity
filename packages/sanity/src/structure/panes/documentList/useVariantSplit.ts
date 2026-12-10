import {useCallback, useMemo, useState} from 'react'

import {type DocumentListPaneItem} from './types'
import {useVariantVersionIds} from './useVariantVersionIds'
import {getResolvedId, splitByVariant} from './variantSplit'

/**
 * The document list's rows, split by the selected variant: with `variantDocumentId`, the documents
 * that have a version for it under a "With this variant" heading, then the ones that show their
 * Default version under "Without this variant", which toggles open and closed. Without a variant,
 * or until it is known which documents have one, the rows as they are.
 *
 * @internal
 */
export function useVariantSplit(
  items: DocumentListPaneItem[],
  variantDocumentId: string | undefined,
): {
  items: DocumentListPaneItem[]
  withoutVariantCollapsed: boolean
  onToggleSection: () => void
} {
  const resolvedIds = useMemo(() => items.map(getResolvedId), [items])
  const withVariantIds = useVariantVersionIds(resolvedIds, variantDocumentId)
  const [withoutVariantCollapsed, setWithoutVariantCollapsed] = useState(false)
  const onToggleSection = useCallback(() => setWithoutVariantCollapsed((value) => !value), [])
  const splitItems = useMemo(
    () =>
      withVariantIds && items.length > 0
        ? splitByVariant(items, withVariantIds, withoutVariantCollapsed)
        : items,
    [items, withVariantIds, withoutVariantCollapsed],
  )
  return {items: splitItems, withoutVariantCollapsed, onToggleSection}
}
