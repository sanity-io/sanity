import {EarthAmericasIcon} from '@sanity/icons/EarthAmericas'
import {HighlightIcon} from '@sanity/icons/Highlight'
import {type DocumentInspector} from 'sanity'
import {type TFunction} from 'sanity/i18n'

import {type CompareVersionsMenuItem} from '../../core/diffView/hooks/useCompareVersionsMenuItem'
import {INSPECT_ACTION_PREFIX} from '../constants'
import {type DocumentEditorFeatures} from '../host'
import {type DocumentInspectorMenuItems} from '../inspectors/DocumentInspectorMenuItemsResolver'
import {type PaneMenuItem} from '../paneMenuNodes'

interface GetMenuItemsParams {
  currentInspector?: DocumentInspector
  features: DocumentEditorFeatures
  hasValue: boolean
  inspectors: DocumentInspector[]
  previewUrl?: string | null
  inspectorMenuItems: DocumentInspectorMenuItems
  t: TFunction
  displayInlineChanges: boolean
  /**
   * From `useCompareVersionsMenuItem()`. `null` leaves "Compare versions" out.
   */
  compareVersionsItem: CompareVersionsMenuItem | null
}

function getInspectorItems({
  currentInspector,
  hasValue,
  inspectors,
  inspectorMenuItems,
}: GetMenuItemsParams): PaneMenuItem[] {
  return inspectors
    .map((inspector) => {
      const menuItem = inspectorMenuItems[inspector.name]

      if (!menuItem || menuItem.hidden) return null

      return {
        action: `${INSPECT_ACTION_PREFIX}${inspector.name}`,
        group: menuItem.showAsAction ? undefined : 'inspectors',
        icon: menuItem.icon,
        disabled: !hasValue,
        selected: currentInspector?.name === inspector.name,
        shortcut: menuItem.hotkeys?.join('+'),
        showAsAction: menuItem.showAsAction,
        title: menuItem.title,
        tone: menuItem.tone,
      }
    })
    .filter(Boolean) as PaneMenuItem[]
}

function getCompareVersionsItem({compareVersionsItem}: GetMenuItemsParams): PaneMenuItem | null {
  return compareVersionsItem && {...compareVersionsItem, group: 'inspectors'}
}

function getInlineChangesItem({displayInlineChanges, t}: GetMenuItemsParams): PaneMenuItem {
  return {
    action: 'toggleInlineChanges',
    group: 'inspectors',
    title: t('toggle-inline-changes.menu-item.title'),
    icon: HighlightIcon,
    // On shows as a selected row with a checkmark at its end, like the inspector toggles
    selected: displayInlineChanges,
  }
}

function getProductionPreviewItem({previewUrl, t}: GetMenuItemsParams): PaneMenuItem | null {
  if (!previewUrl) return null

  return {
    action: 'production-preview',
    group: 'links',
    title: t('production-preview.menu-item.title'),
    icon: EarthAmericasIcon,
    shortcut: 'Ctrl+Alt+O',
  }
}

export function getMenuItems(params: GetMenuItemsParams): PaneMenuItem[] {
  const inspectorItems = getInspectorItems(params)
  const items = [
    // Get production preview item
    getProductionPreviewItem(params),
    getCompareVersionsItem(params),
    getInlineChangesItem(params),
  ].filter(Boolean) as PaneMenuItem[]

  return [...inspectorItems, ...items]
}
