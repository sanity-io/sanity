import {getPublishedId, isDraftId} from '../../../core/util/draftUtils'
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
  /** The section's rows are left out of the list. */
  collapsed: boolean
  /**
   * Set when one side would be empty, so the list is not split: a single line says that none, or
   * every one, of the listed documents has the variant, and the rows follow as they are.
   */
  note?: 'none-have' | 'all-have'
}

/** @internal */
export type DocumentListSectionsCollapsed = Readonly<Record<DocumentListSectionKey, boolean>>

/** @internal */
export function isDocumentListSectionItem(
  item: DocumentListPaneItem,
): item is DocumentListSectionItem {
  return item._type === DOCUMENT_LIST_SECTION_TYPE
}

/**
 * The id of the base document a document or version id belongs to: a variant version
 * (`versions.<scope>.<id>`, also for a variant's draft) and a draft both name their base's
 * published id.
 */
export function getBaseId(id: string): string {
  const published = getPublishedId(id)
  return isDraftId(published) ? getPublishedId(published) : published
}

/** The id of the document a list item was resolved from: its variant's version, or the base's. */
export function getResolvedId(item: DocumentListPaneItem): string {
  const originalId = (item as {_originalId?: unknown})._originalId
  return typeof originalId === 'string' ? originalId : item._id
}

function sectionItem(
  section: DocumentListSectionKey,
  count: number,
  collapsed: boolean,
): DocumentListSectionItem {
  return {
    _id: `__section-${section}`,
    _type: DOCUMENT_LIST_SECTION_TYPE,
    hasPublished: false,
    hasDraft: false,
    section,
    count,
    collapsed,
  }
}

function noteItem(note: 'none-have' | 'all-have', count: number): DocumentListSectionItem {
  return {...sectionItem('with-variant', count, false), _id: '__section-note', note}
}

/**
 * With a variant selected, the list in two sections: the documents that have a version for the
 * variant (a published or draft variant version, whichever version the list resolved), then the
 * ones that don't. Each section starts with a heading row; a collapsed section's rows are left
 * out, and an empty section can't collapse.
 *
 * When one side would be empty, grouping says nothing: the list is not split, and a single line
 * says that none, or all, of its documents have the variant.
 *
 * Membership is by base document, not by the id the list resolved: in the Published perspective a
 * document whose variant version is only a draft resolves to its Default, yet it has a version for
 * the variant, as its row's filled mark says.
 */
export function splitByVariant(
  items: DocumentListPaneItem[],
  withVariantBaseIds: ReadonlySet<string>,
  collapsed: DocumentListSectionsCollapsed,
): DocumentListPaneItem[] {
  const withVariant: DocumentListPaneItem[] = []
  const withoutVariant: DocumentListPaneItem[] = []
  for (const item of items) {
    ;(withVariantBaseIds.has(getBaseId(getResolvedId(item))) ? withVariant : withoutVariant).push(
      item,
    )
  }
  if (withVariant.length === 0) return [noteItem('none-have', 0), ...items]
  if (withoutVariant.length === 0) return [noteItem('all-have', items.length), ...items]
  const withCollapsed = collapsed['with-variant'] && withVariant.length > 0
  const withoutCollapsed = collapsed['without-variant'] && withoutVariant.length > 0
  return [
    sectionItem('with-variant', withVariant.length, withCollapsed),
    ...(withCollapsed ? [] : withVariant),
    sectionItem('without-variant', withoutVariant.length, withoutCollapsed),
    ...(withoutCollapsed ? [] : withoutVariant),
  ]
}
