import {StackIcon} from '@sanity/icons/Stack'
import {StackCompactIcon} from '@sanity/icons/StackCompact'
import {type SchemaType, type SortOrdering} from '@sanity/types'
import startCase from 'lodash-es/startCase.js'

import {RELEASE_DOCUMENT_TYPE} from '../../core/releases/store/constants'
import {VARIANT_DOCUMENT_TYPE} from '../../core/variants/store/constants'
import {structureLocaleNamespace} from '../i18n'
import {type DocumentListBuilder} from './DocumentList'
import {DocumentTypeListBuilder, type DocumentTypeListInput} from './DocumentTypeList'
import {defaultIntentChecker} from './Intent'
import {type List} from './List'
import {type ListItem, ListItemBuilder} from './ListItem'
import {getOrderingMenuItemsForSchemaType, MenuItemBuilder} from './MenuItem'
import {DEFAULT_SELECTED_ORDERING_OPTION} from './Sort'
import {type Collection} from './StructureNodes'
import {type StructureContext} from './types'
import {markDefaultDocumentTypeChild} from './util/defaultDocumentTypeChild'

const BUNDLED_DOC_TYPES = [
  'sanity.imageAsset',
  'sanity.fileAsset',
  RELEASE_DOCUMENT_TYPE,
  VARIANT_DOCUMENT_TYPE,
]

function isBundledDocType(typeName: string) {
  return BUNDLED_DOC_TYPES.includes(typeName)
}

function isDocumentType(schemaType: SchemaType) {
  return schemaType.type?.name === 'document'
}

function isList(collection: Collection): collection is List {
  return collection.type === 'list'
}

function getDocumentTypes({schema, document}: StructureContext): string[] {
  // Schema types used by at least one singleton definition are excluded from
  // default document lists, unless one of those definitions sets
  // `allowNonSingletonDocuments`. Developers surface singletons explicitly via
  // `S.document().singleton()`, `S.listItem().singleton()`, or
  // `S.list().singletons()`.
  //
  // `S.documentTypeList(typeName)`, which is never filtered, can be used to
  // create document list showing singleton and non-singleton documents that
  // share a schema type.
  const allowsNonSingletonDocuments = new Set(
    document.singletons
      .filter((singleton) => singleton.allowNonSingletonDocuments)
      .map((singleton) => singleton.schemaType),
  )
  const singletonSchemaTypeNames = new Set(
    document.singletons
      .map((singleton) => singleton.schemaType)
      .filter((schemaType) => !allowsNonSingletonDocuments.has(schemaType)),
  )

  return schema
    .getTypeNames()
    .filter((n) => {
      const schemaType = schema.get(n)
      return schemaType && isDocumentType(schemaType)
    })
    .filter((n) => !isBundledDocType(n))
    .filter((n) => !singletonSchemaTypeNames.has(n))
}

export function getDocumentTypeListItems(context: StructureContext): ListItemBuilder[] {
  const types = getDocumentTypes(context)
  return types.map((typeName) => getDocumentTypeListItem(context, typeName))
}

export function getDocumentTypeListItem(
  context: StructureContext,
  typeName: string,
): ListItemBuilder {
  const {schema} = context

  const type = schema.get(typeName)
  if (!type) {
    throw new Error(`Schema type with name "${typeName}" not found`)
  }

  const title = type.title || startCase(typeName)

  return new ListItemBuilder(context)
    .id(typeName)
    .title(title)
    .schemaType(type)
    .child(
      markDefaultDocumentTypeChild((id, childContext) => {
        const parent = childContext.parent as Collection
        const parentItem = isList(parent)
          ? (parent.items.find((item) => item.id === id) as ListItem)
          : null

        let list = getDocumentTypeList(context, typeName)
        if (parentItem && parentItem.title) {
          list = list.title(parentItem.title)
        }

        return list
      }, typeName),
    )
}

export function getDocumentTypeList(
  context: StructureContext,
  typeNameOrSpec: string | DocumentTypeListInput,
): DocumentListBuilder {
  const {schema, resolveDocumentNode} = context

  const schemaType = typeof typeNameOrSpec === 'string' ? typeNameOrSpec : typeNameOrSpec.schemaType
  const typeName = typeof schemaType === 'string' ? schemaType : schemaType.name
  const spec: DocumentTypeListInput =
    typeof typeNameOrSpec === 'string' ? {schemaType} : typeNameOrSpec

  const type = schema.get(typeName)
  if (!type) {
    throw new Error(`Schema type with name "${typeName}" not found`)
  }

  const title = type.title || startCase(typeName)

  let list: DocumentListBuilder = new DocumentTypeListBuilder(context)
    .id(spec.id || typeName)
    .title(spec.title || title)
    .filter('_type == $type')
    .params({type: typeName})
    .schemaType(type)
    // The type's own first ordering (e.g. by title) when its schema defines one: a stable order
    // that does not reshuffle the list whenever a document, or the version shown of it, is edited.
    // Types without orderings keep the last-edited order.
    .defaultOrdering(getDefaultOrdering(type).by)
    .menuItemGroups(
      spec.menuItemGroups || [
        {
          id: 'sorting',
          title: 'Sort',
          i18n: {title: {key: 'menu-item-groups.sorting-group', ns: structureLocaleNamespace}},
        },
        {
          id: 'layout',
          title: 'Layout',
          i18n: {title: {key: 'menu-item-groups.layout-group', ns: structureLocaleNamespace}},
        },
        {
          id: 'actions',
          title: 'Actions',
          i18n: {title: {key: 'menu-item-groups.actions-group', ns: structureLocaleNamespace}},
        },
      ],
    )
    .child(
      spec.child ||
        ((documentId: string) => resolveDocumentNode({schemaType: typeName, documentId})),
    )
    .canHandleIntent(spec.canHandleIntent || defaultIntentChecker)
    .menuItems(
      spec.menuItems || [
        // Create new (from action button) will be added in serialization step of GenericList

        // Sort by <Y>
        ...getOrderingMenuItemsForSchemaType(context, type),

        // Display as <Z>
        new MenuItemBuilder(context)
          .group('layout')
          .i18n({title: {key: 'menu-items.layout.compact-view', ns: structureLocaleNamespace}})
          .title('Compact view') // fallback title
          .icon(StackCompactIcon)
          .action('setLayout')
          .params({layout: 'default'}),

        new MenuItemBuilder(context)
          .group('layout')
          .i18n({title: {key: 'menu-items.layout.detailed-view', ns: structureLocaleNamespace}})
          .title('Detailed view') // fallback title
          .icon(StackIcon)
          .action('setLayout')
          .params({layout: 'detail'}),

        // Create new (from menu) will be added in serialization step of GenericList
      ],
    )

  if (spec.minWidth !== undefined) {
    list = list.minWidth(spec.minWidth)
  }
  if (spec.currentMaxWidth !== undefined) {
    list = list.currentMaxWidth(spec.currentMaxWidth)
  }
  if (spec.maxWidth !== undefined) {
    list = list.maxWidth(spec.maxWidth)
  }

  return list
}

/** Fields that name a document: an ordering by one of them keeps a list in a stable, readable order. */
const TITLE_LIKE_FIELDS = new Set(['title', 'name', 'label', 'heading', 'header'])

/**
 * The default ordering of a document type list: the type's first ordering by a title-like field
 * (its own, or the one the schema guesses from a `title` or `name` field), else last edited. A
 * title order does not reshuffle the list whenever a document, or the version shown of it, is
 * edited; a type without a title-like field keeps the last-edited order rather than an arbitrary
 * one.
 *
 * @internal
 */
export function getDefaultOrdering(type: SchemaType): SortOrdering {
  const orderings = 'orderings' in type ? (type.orderings as SortOrdering[] | undefined) : undefined
  const byTitle = orderings?.find(
    (ordering) => ordering.by.length > 0 && TITLE_LIKE_FIELDS.has(ordering.by[0].field),
  )
  return byTitle ?? DEFAULT_SELECTED_ORDERING_OPTION
}
