import {type DocumentListPaneItem} from './types'

/** The `_type` of the heading rows the variant split puts into the document list. */
export const DOCUMENT_LIST_SECTION_TYPE = '__document-list-section'

/** @internal */
export type DocumentListSectionKey = 'with-variant' | 'without-variant'

/** @internal */
export interface DocumentListSectionItem extends DocumentListPaneItem {
  _type: typeof DOCUMENT_LIST_SECTION_TYPE
  section: DocumentListSectionKey
  count: number
}

/** @internal */
export function isDocumentListSectionItem(
  item: DocumentListPaneItem,
): item is DocumentListSectionItem {
  return item._type === DOCUMENT_LIST_SECTION_TYPE
}

/** The id of the document a list item was resolved from: its variant's version, or the base's. */
export function getResolvedId(item: DocumentListPaneItem): string {
  const originalId = (item as {_originalId?: unknown})._originalId
  return typeof originalId === 'string' ? originalId : item._id
}

function sectionItem(section: DocumentListSectionKey, count: number): DocumentListSectionItem {
  return {
    _id: `__section-${section}`,
    _type: DOCUMENT_LIST_SECTION_TYPE,
    hasPublished: false,
    hasDraft: false,
    section,
    count,
  }
}

/**
 * With a variant selected, the list in two sections: the documents that have a version for the
 * variant, then the ones that show their Default version instead. Each section starts with a
 * heading row; the second section's rows are left out while it is collapsed.
 */
export function splitByVariant(
  items: DocumentListPaneItem[],
  withVariantIds: ReadonlySet<string>,
  withoutCollapsed: boolean,
): DocumentListPaneItem[] {
  const withVariant: DocumentListPaneItem[] = []
  const withoutVariant: DocumentListPaneItem[] = []
  for (const item of items) {
    ;(withVariantIds.has(getResolvedId(item)) ? withVariant : withoutVariant).push(item)
  }
  return [
    sectionItem('with-variant', withVariant.length),
    ...withVariant,
    sectionItem('without-variant', withoutVariant.length),
    ...(withoutCollapsed ? [] : withoutVariant),
  ]
}
