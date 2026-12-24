import {useCallback, useMemo, useState} from 'react'

import {type DocumentListPaneItem} from './types'
import {useVariantVersionIds} from './useVariantVersionIds'
import {
  type DocumentListSectionKey,
  type DocumentListSectionsCollapsed,
  getResolvedId,
  splitByVariant,
} from './variantSplit'

const NONE_COLLAPSED: DocumentListSectionsCollapsed = {
  'with-variant': false,
  'without-variant': false,
}

/**
 * The document list's rows, split by the selected variant: with `variantDocumentId`, the documents
 * that have a version for it under a "With variant" heading, then the others under "Without
 * variant". Either section toggles open and closed. Without a variant, or until it is known which
 * documents have one, the rows as they are.
 *
 * @internal
 */
export function useVariantSplit(
  items: DocumentListPaneItem[],
  variantDocumentId: string | undefined,
): {
  items: DocumentListPaneItem[]
  onToggleSection: (section: DocumentListSectionKey) => void
} {
  const resolvedIds = useMemo(() => items.map(getResolvedId), [items])
  const withVariantIds = useVariantVersionIds(resolvedIds, variantDocumentId)
  const [collapsed, setCollapsed] = useState<DocumentListSectionsCollapsed>(NONE_COLLAPSED)
  const onToggleSection = useCallback(
    (section: DocumentListSectionKey) =>
      setCollapsed((value) => ({...value, [section]: !value[section]})),
    [],
  )
  const splitItems = useMemo(
    () =>
      withVariantIds && items.length > 0 ? splitByVariant(items, withVariantIds, collapsed) : items,
    [items, withVariantIds, collapsed],
  )
  return {items: splitItems, onToggleSection}
}
