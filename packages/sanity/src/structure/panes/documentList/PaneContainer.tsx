import {dequal as isEqual} from 'dequal/lite'
import {memo, useCallback, useMemo, useState} from 'react'
import {type GeneralDocumentListLayoutKey, type ObjectSchemaType} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useSchema} from '../../../core/hooks/useSchema'
import {useI18nText} from '../../../core/i18n/hooks/useI18nText'
import {useWorkspace} from '../../../core/studio/workspace'
import {EMPTY_ARRAY} from '../../../core/util/empty'
import {Pane} from '../../components/pane/Pane'
import {structureLocaleNamespace} from '../../i18n'
import {assignId} from '../../structureResolvers/assignId'
import {type PaneMenuItem, type PaneMenuItemGroup} from '../../types'
import {useStructureToolSetting} from '../../useStructureToolSetting'
import {type BaseStructureToolPaneProps} from '../types'
import {DEFAULT_ORDERING, EMPTY_RECORD} from './constants'
import {DocumentListPane} from './DocumentListPane'
import {
  findStaticTypesInFilter,
  fromStaticSortOrder,
  toStaticSortOrder,
  validateSortOrder,
} from './helpers'
import {PaneHeader} from './PaneHeader'
import {type SortOrder, type StaticSortOrder} from './types'
import {useGroupByVariantSetting} from './useGroupByVariantSetting'
/**
 * Type for custom menu item state storage.
 * Maps menu item IDs to their current state values.
 */
type CustomMenuItemState = Record<string, unknown>

/**
 * Adds auto-generated IDs to menu items that don't have one.
 */
const addIdsToMenuItems = (menuItems?: PaneMenuItem[]): PaneMenuItem[] | undefined => {
  return menuItems?.map((item) => {
    if (item.id) return item
    return {...item, id: assignId(item)}
  })
}

/**
 * @internal exported for testing
 */
export const addSelectedStateToMenuItems = (options: {
  menuItems?: PaneMenuItem[]
  sortOrderRaw?: SortOrder
  layout?: GeneralDocumentListLayoutKey
  customMenuItemState?: CustomMenuItemState
  schemaType?: ObjectSchemaType
  disabledSortReason?: string
}) => {
  const {
    menuItems,
    sortOrderRaw,
    layout,
    customMenuItemState = {},
    schemaType,
    disabledSortReason,
  } = options

  return menuItems?.map((item) => {
    if (item.params?.layout) {
      return {
        ...item,
        selected: layout === item.params?.layout,
      }
    }

    if (item?.params?.by) {
      const itemSortOrder: SortOrder = {by: item.params.by}

      const isInvalidSortOrder =
        validateSortOrder(itemSortOrder, schemaType, DEFAULT_ORDERING) !== itemSortOrder

      const staticSortBy = toStaticSortOrder({by: sortOrderRaw?.by ?? EMPTY_ARRAY}).by
      const itemSortBy = toStaticSortOrder({by: item?.params?.by ?? EMPTY_ARRAY}).by

      return {
        ...item,
        selected: isEqual(staticSortBy, itemSortBy),
        ...(isInvalidSortOrder && {
          disabled: {reason: disabledSortReason},
        }),
      }
    }

    // Check custom menu item state by id
    if (item.id && item.id in customMenuItemState) {
      const storedValue = customMenuItemState[item.id]
      const itemValue = item.params?.value ?? true
      return {
        ...item,
        selected: isEqual(storedValue, itemValue),
      }
    }

    // Preserve any existing selected state, default to false
    return {...item, selected: item.selected ?? false}
  })
}

/**
 * Appends restore-default items to the Sort and Layout groups. Injected at
 * render time so panes with custom `menuItems` still receive them.
 *
 * @internal exported for testing
 */
export const appendRestoreDefaultItems = (options: {
  menuItems?: PaneMenuItem[]
  isSortDefault: boolean
  isLayoutDefault: boolean
  restoreSortDisabledReason: string
  restoreLayoutDisabledReason: string
  suppressRestoreDefaults?: boolean
}): PaneMenuItem[] => {
  const {
    menuItems = [],
    isSortDefault,
    isLayoutDefault,
    restoreSortDisabledReason,
    restoreLayoutDisabledReason,
    suppressRestoreDefaults,
  } = options

  if (suppressRestoreDefaults) return menuItems

  // Only attach a restore item to a group that already has items, so a pane
  // that removed them (e.g. `menuItems([])`) does not get them back.
  const hasSortItems = menuItems.some(
    (item) => item.group === 'sorting' || item.action === 'setSortOrder',
  )
  const hasLayoutItems = menuItems.some(
    (item) => item.group === 'layout' || item.action === 'setLayout',
  )

  const restoreDefaultSortOrderItem: PaneMenuItem = {
    group: 'sorting',
    action: 'restoreDefaultSortOrder',
    i18n: {title: {key: 'menu-items.sort-by.restore-default', ns: structureLocaleNamespace}},
    title: 'Default sort',
    params: {hideSelectionIndicator: true},
    ...(isSortDefault && {disabled: {reason: restoreSortDisabledReason}}),
  }

  const restoreDefaultLayoutItem: PaneMenuItem = {
    group: 'layout',
    action: 'restoreDefaultLayout',
    i18n: {title: {key: 'menu-items.layout.restore-default', ns: structureLocaleNamespace}},
    title: 'Default view',
    params: {hideSelectionIndicator: true},
    ...(isLayoutDefault && {disabled: {reason: restoreLayoutDisabledReason}}),
  }

  return [
    ...menuItems,
    ...(hasSortItems ? [restoreDefaultSortOrderItem] : []),
    ...(hasLayoutItems ? [restoreDefaultLayoutItem] : []),
  ]
}

/**
 * Adds Group by variant, in its own Group section, to a list whose menu has layout items (the
 * document lists Structure builds). A pane that removed them keeps its menu as it is.
 *
 * @internal exported for testing
 */
export const appendGroupByVariantItem = (options: {
  menuItems: PaneMenuItem[]
  groupByVariant: boolean
}): PaneMenuItem[] => {
  const {menuItems, groupByVariant} = options
  const hasLayoutItems = menuItems.some(
    (item) => item.group === 'layout' || item.action === 'setLayout',
  )
  if (!hasLayoutItems) return menuItems
  return [
    ...menuItems,
    {
      group: 'grouping',
      action: 'toggleGroupByVariant',
      i18n: {title: {key: 'menu-items.group-by-variant', ns: structureLocaleNamespace}},
      title: 'Group by variant',
      selected: groupByVariant,
    },
  ]
}

/** The Group section goes after Layout, or at the end when there is no Layout section. */
function insertGroupingGroup(groups: PaneMenuItemGroup[] = []): PaneMenuItemGroup[] {
  if (groups.some((group) => group.id === 'grouping')) return groups
  const grouping: PaneMenuItemGroup = {
    id: 'grouping',
    title: 'Group',
    i18n: {title: {key: 'menu-item-groups.grouping-group', ns: structureLocaleNamespace}},
  }
  const layoutIndex = groups.findIndex((group) => group.id === 'layout')
  if (layoutIndex === -1) return [...groups, grouping]
  return [...groups.slice(0, layoutIndex + 1), grouping, ...groups.slice(layoutIndex + 1)]
}

/**
 * @internal
 */
export const PaneContainer = memo(function PaneContainer(
  props: BaseStructureToolPaneProps<'documentList'>,
) {
  const {index, isSelected, pane, paneKey} = props

  const {
    currentMaxWidth = 350,
    defaultLayout = 'default',
    initialValueTemplates = EMPTY_ARRAY,
    maxWidth = 640,
    menuItemGroups,
    menuItems,
    minWidth = 320,
    options,
    suppressRestoreDefaultMenuItems,
  } = pane
  const {defaultOrdering = EMPTY_ARRAY, filter} = options
  const params = options.params || EMPTY_RECORD
  const typeName = useMemo(() => {
    const staticTypes = findStaticTypesInFilter(filter, params)
    if (staticTypes?.length === 1) return staticTypes[0]
    return null
  }, [filter, params])

  const [layout, setLayout] = useStructureToolSetting<GeneralDocumentListLayoutKey>(
    'layout',
    typeName ?? pane.id, //pane.id for anything that is not documentTypeList
    defaultLayout,
  )

  const {title} = useI18nText(pane)

  // Ensure that we use the defaultOrdering value from structure builder if any as the default
  const defaultSortOrder = useMemo(() => {
    return defaultOrdering?.length > 0 ? {by: defaultOrdering} : DEFAULT_ORDERING
  }, [defaultOrdering])

  const [storedSortOrderRaw, setStoredSortOrder] = useStructureToolSetting<StaticSortOrder>(
    'sort-order',
    typeName ?? pane.id, //pane.id for anything that is not documentTypeList
    defaultSortOrder,
  )

  const schema = useSchema()
  const schemaType = useMemo(
    () => (typeName ? (schema.get(typeName) as ObjectSchemaType | undefined) : undefined),
    [typeName, schema],
  )
  const {t} = useTranslation(structureLocaleNamespace)

  // Rehydrate the live `schemaType` onto each persisted entry. The
  // pane already knows the type via `typeName`, so no discriminator
  // is needed in storage.
  const sortOrderRaw = useMemo<SortOrder | undefined>(
    () => fromStaticSortOrder(storedSortOrderRaw, schemaType),
    [storedSortOrderRaw, schemaType],
  )

  const validatedSortOrder = useMemo(() => {
    if (!sortOrderRaw) return sortOrderRaw
    return validateSortOrder(sortOrderRaw, schemaType, defaultSortOrder)
  }, [sortOrderRaw, schemaType, defaultSortOrder])

  const handleSetSortOrder = useCallback(
    async (newSortOrder: SortOrder) => {
      const validated = validateSortOrder(newSortOrder, schemaType, defaultSortOrder)
      await setStoredSortOrder(toStaticSortOrder(validated))
    },
    [setStoredSortOrder, schemaType, defaultSortOrder],
  )

  // Clear the stored preference instead of writing the default: the key is
  // shared per type, so writing would leak this list's default onto its siblings.
  const handleRestoreDefaultSortOrder = useCallback(async () => {
    await setStoredSortOrder(null)
  }, [setStoredSortOrder])

  const handleRestoreDefaultLayout = useCallback(async () => {
    await setLayout(null)
  }, [setLayout])

  // Group by variant: with variants on, the list can split into the documents that have a version
  // for the selected variant and the ones that show Default. Off by default; remembered per type.
  const variantsEnabled = useWorkspace().beta?.variants?.enabled === true
  const [storedGroupByVariant, handleToggleGroupByVariant] = useGroupByVariantSetting(
    typeName ?? pane.id,
  )
  const groupByVariant = variantsEnabled && storedGroupByVariant

  const [customMenuItemState, setCustomMenuItemState] = useState<CustomMenuItemState>({})

  const menuItemsWithIds = useMemo(() => addIdsToMenuItems(menuItems), [menuItems])

  const disabledSortReason = t('panes.document-list-pane.sort-order.disabled-reason')

  const menuItemsWithSelectedState = useMemo(
    () =>
      addSelectedStateToMenuItems({
        menuItems: menuItemsWithIds,
        sortOrderRaw: validatedSortOrder,
        layout,
        customMenuItemState,
        schemaType,
        disabledSortReason,
      }),
    [
      customMenuItemState,
      disabledSortReason,
      layout,
      menuItemsWithIds,
      schemaType,
      validatedSortOrder,
    ],
  )

  const isLayoutDefault = layout === defaultLayout
  // Compare the stored static order, not the hydrated validatedSortOrder.
  const isSortDefault = useMemo(
    () => isEqual(storedSortOrderRaw?.by ?? [], toStaticSortOrder(defaultSortOrder).by),
    [storedSortOrderRaw, defaultSortOrder],
  )

  const menuItemsWithRestoreDefaults = useMemo(
    () =>
      appendRestoreDefaultItems({
        menuItems: menuItemsWithSelectedState,
        isSortDefault,
        isLayoutDefault,
        restoreSortDisabledReason: t('menu-items.sort-by.restore-default.disabled-reason'),
        restoreLayoutDisabledReason: t('menu-items.layout.restore-default.disabled-reason'),
        suppressRestoreDefaults: suppressRestoreDefaultMenuItems,
      }),
    [
      menuItemsWithSelectedState,
      isSortDefault,
      isLayoutDefault,
      t,
      suppressRestoreDefaultMenuItems,
    ],
  )

  const menuItemsWithGrouping = useMemo(
    () =>
      variantsEnabled
        ? appendGroupByVariantItem({
            menuItems: menuItemsWithRestoreDefaults,
            groupByVariant,
          })
        : menuItemsWithRestoreDefaults,
    [groupByVariant, menuItemsWithRestoreDefaults, variantsEnabled],
  )
  const menuItemGroupsWithGrouping = useMemo(
    () =>
      variantsEnabled && menuItemsWithGrouping !== menuItemsWithRestoreDefaults
        ? insertGroupingGroup(menuItemGroups)
        : menuItemGroups,
    [menuItemGroups, menuItemsWithGrouping, menuItemsWithRestoreDefaults, variantsEnabled],
  )

  return (
    <Pane
      data-ui="DocumentListPane"
      // Studio tours point at a list that offers Group by variant
      data-tour-anchor={
        menuItemsWithGrouping !== menuItemsWithRestoreDefaults ? 'document-list' : undefined
      }
      id={paneKey}
      minWidth={minWidth}
      currentMaxWidth={currentMaxWidth}
      maxWidth={maxWidth}
      selected={isSelected}
    >
      <PaneHeader
        customMenuItemState={customMenuItemState}
        index={index}
        initialValueTemplates={initialValueTemplates}
        menuItemGroups={menuItemGroupsWithGrouping}
        menuItems={menuItemsWithGrouping}
        toggleGroupByVariant={handleToggleGroupByVariant}
        setLayout={setLayout}
        setSortOrder={handleSetSortOrder}
        setCustomMenuItemState={setCustomMenuItemState}
        restoreDefaultLayout={handleRestoreDefaultLayout}
        restoreDefaultSortOrder={handleRestoreDefaultSortOrder}
        title={title}
      />
      <DocumentListPane
        {...props}
        groupByVariant={groupByVariant}
        sortOrder={validatedSortOrder}
        layout={layout}
      />
    </Pane>
  )
})
