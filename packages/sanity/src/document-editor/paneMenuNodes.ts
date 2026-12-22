import {type I18nTextRecord} from '@sanity/types'
import {type ComponentType, type ReactNode} from 'react'

import {type DocumentFieldActionNode} from '../core/config/document/fieldActions/types'
import {type DocumentEditorContextValue} from './hooks/useDocumentEditor'

/**
 * A menu item of the document pane, Structure's `PaneMenuItem`.
 *
 * @internal
 */
export type PaneMenuItem = Parameters<DocumentEditorContextValue['onMenuAction']>[0]

/**
 * A menu item group of the document pane, Structure's `PaneMenuItemGroup`.
 *
 * @internal
 */
export type PaneMenuItemGroup = DocumentEditorContextValue['menuItemGroups'][number]

/**
 * A field action shown in a pane menu, Structure's `DocumentFieldMenuActionNode`.
 *
 * @internal
 */
export type DocumentFieldMenuActionNode = DocumentFieldActionNode & {
  intent?: PaneMenuItem['intent']
}

export interface _PaneMenuItem {
  type: 'item'
  key: string

  disabled?: boolean | {reason: ReactNode}
  /** When true, hides all icon indicators showing this menu item is selected. */
  hideSelectionIndicator?: boolean
  hotkey?: string
  icon: ComponentType | ReactNode
  iconRight?: ComponentType | ReactNode
  intent?: PaneMenuItem['intent']
  onAction: () => void
  renderAsButton: boolean
  selected?: boolean
  title?: string
  i18n?: I18nTextRecord<'title'>
  tone?: 'primary' | 'critical' | 'caution' | 'positive'
}

export interface _PaneMenuGroup {
  type: 'group'
  key: string

  disabled?: boolean | {reason: ReactNode}
  expanded: boolean
  icon?: ComponentType | ReactNode
  title?: string
  i18n?: I18nTextRecord<'title'>
  children: _PaneMenuNode[]
  renderAsButton: boolean
}

export interface _PaneMenuDivider {
  type: 'divider'
  key: string
}

export type _PaneMenuNode = _PaneMenuItem | _PaneMenuGroup | _PaneMenuDivider
