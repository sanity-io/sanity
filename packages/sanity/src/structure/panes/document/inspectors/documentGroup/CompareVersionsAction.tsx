import {useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useDocumentIdStack} from '../../../../../core/hooks/useDocumentIdStack'
import {Button} from '../../../../../ui-components/button/Button'
import {structureLocaleNamespace} from '../../../../i18n'
import {getCompareVersionsItem} from '../../menuItems'
import {useCompareVersionsDocuments} from '../../useCompareVersionsDocuments'
import {useDocumentPane} from '../../useDocumentPane'

/**
 * Shortcut to the document pane's "Compare versions" menu item, rendered in the document group
 * inventory header as an icon button labelled by the menu item's title. It dispatches the menu item
 * itself, so the pane opens the same comparison.
 *
 * @internal
 */
export function CompareVersionsAction() {
  const {displayed, documentId, editState, onMenuAction} = useDocumentPane()
  const {t} = useTranslation(structureLocaleNamespace)
  const compareVersionsDocuments = useCompareVersionsDocuments({displayed, documentId, editState})
  // With Variants on, the action works on any version, the first in its group included
  const compareWithoutPrevious = Boolean(useWorkspace().beta?.variants?.enabled)
  const item = getCompareVersionsItem({compareVersionsDocuments, compareWithoutPrevious, t})

  return (
    <Button
      aria-label={item.title}
      data-testid="document-group-inventory-compare-versions"
      data-tour-anchor="document-compare-versions"
      disabled={Boolean(item.disabled)}
      icon={item.icon}
      mode="bleed"
      onClick={() => onMenuAction(item)}
      tooltipProps={{content: item.title}}
    />
  )
}
