import {EarthAmericasIcon} from '@sanity/icons/EarthAmericas'
import {HighlightIcon} from '@sanity/icons/Highlight'
import {TransferIcon} from '@sanity/icons/Transfer'
import {type DocumentInspector, type DocumentInspectorMenuItem} from 'sanity'
import {type TFunction} from 'sanity/i18n'

import {type DiffViewContextValue} from '../../../core/diffView/types/diffViewContext'
import {type PaneMenuItem, type StructureToolFeatures} from '../../types'
import {INSPECT_ACTION_PREFIX} from './constants'

interface GetMenuItemsParams {
  currentInspector?: DocumentInspector
  features: StructureToolFeatures
  hasValue: boolean
  inspectors: DocumentInspector[]
  previewUrl?: string | null
  inspectorMenuItems: DocumentInspectorMenuItem[]
  t: TFunction
  displayInlineChanges: boolean
  /**
   * The document's diff view, from `useDiffView()`. Without one, there is no "Compare versions".
   */
  diffView: DiffViewContextValue | null
}

function getInspectorItems({
  currentInspector,
  hasValue,
  inspectors,
  inspectorMenuItems,
}: GetMenuItemsParams): PaneMenuItem[] {
  return inspectors
    .map((inspector, index) => {
      const menuItem = inspectorMenuItems[index]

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

function getCompareVersionsItem({diffView, t}: GetMenuItemsParams): PaneMenuItem | null {
  if (diffView === null) return null

  const {compareVersions} = diffView

  return {
    action: () => compareVersions?.(),
    group: 'inspectors',
    title: t('compare-versions.menu-item.title'),
    icon: TransferIcon,
    disabled: typeof compareVersions === 'undefined' && {
      reason: t('compare-versions.menu-item.disabled-reason'),
    },
  }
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
