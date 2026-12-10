import {DocumentsIcon} from '@sanity/icons/Documents'
import {useTranslation} from 'sanity/i18n'

import {Button} from '../../../../../ui-components/button/Button'
import {useDocumentGroupInspectorState} from '../../inspectors/documentGroup/useDocumentGroupInspectorState'
import {useDocumentPane} from '../../useDocumentPane'

/**
 * Toggles the document group inspector, which hosts the document group inventory. It reads like
 * the other buttons of the bottom bar: neutral tone, no fill at rest, square corners, with the
 * stacked documents icon before the label.
 *
 * @internal
 */
export function DocumentGroupInventoryButton() {
  const {t} = useTranslation()
  const {inspector, openInspector, closeInspector} = useDocumentPane()

  const {isDocumentGroupInventoryActive, setIsDocumentGroupInventoryActive} =
    useDocumentGroupInspectorState({
      currentInspector: inspector ?? undefined,
      openInspector,
      closeInspector,
    })

  return (
    <Button
      data-testid="action-document-group-inventory"
      data-tour-anchor="document-group-inventory-button"
      icon={DocumentsIcon}
      mode="bleed"
      onClick={() => setIsDocumentGroupInventoryActive(!isDocumentGroupInventoryActive)}
      selected={isDocumentGroupInventoryActive}
      text={t('document-group-inventory.action.manage-versions')}
    />
  )
}
