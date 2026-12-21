import {type RefAttributes, type RefObject, useEffect, useMemo, useState} from 'react'
import {useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'

import {useCompareVersionsMenuItem} from '../../../../core/diffView/hooks/useCompareVersionsMenuItem'
import {DocumentPanelHeader} from '../../../../document-editor/header/DocumentPanelHeader'
import {
  DocumentInspectorMenuItemsResolver,
  type DocumentInspectorMenuItems,
} from '../../../../document-editor/inspectors/DocumentInspectorMenuItemsResolver'
import {structureLocaleNamespace} from '../../../i18n'
import {type PaneMenuItem} from '../../../types'
import {useStructureTool} from '../../../useStructureTool'
import {getMenuItems} from '../menuItems'
import {useDocumentPane} from '../useDocumentPane'

interface DocumentLayoutHeaderProps {
  /** Receives the menu items, for the layout's keyboard shortcuts. */
  menuItemsRef: RefObject<PaneMenuItem[]>
}

/**
 * Resolves the document menu items and renders the header with them. The inspector menu items
 * change while the user edits (validation, for one), so their state lives here, where a change only
 * renders the header, not the whole document layout.
 */
export function DocumentLayoutHeader(
  props: DocumentLayoutHeaderProps & RefAttributes<HTMLDivElement>,
) {
  const {menuItemsRef, ref} = props
  const {documentId, documentType, inspector, inspectors, previewUrl, value} = useDocumentPane()
  const {stickyParams} = useRouter()
  const {features} = useStructureTool()
  const {t} = useTranslation(structureLocaleNamespace)

  const [inspectorMenuItems, setInspectorMenuItems] = useState<DocumentInspectorMenuItems>({})

  const currentInspector = useMemo(
    () => inspectors?.find((i) => i.name === inspector?.name),
    [inspectors, inspector?.name],
  )

  const hasValue = Boolean(value)
  const compareVersionsItem = useCompareVersionsMenuItem()

  const menuItems = useMemo(
    () =>
      getMenuItems({
        currentInspector,
        features,
        hasValue,
        inspectorMenuItems,
        inspectors,
        previewUrl,
        t,
        displayInlineChanges: stickyParams.displayInlineChanges === 'true',
        compareVersionsItem,
      }),
    [
      compareVersionsItem,
      currentInspector,
      features,
      hasValue,
      inspectorMenuItems,
      inspectors,
      previewUrl,
      t,
      stickyParams.displayInlineChanges,
    ],
  )

  useEffect(() => {
    menuItemsRef.current = menuItems
  }, [menuItems, menuItemsRef])

  return (
    <>
      {inspectors.length > 0 && (
        <DocumentInspectorMenuItemsResolver
          documentId={documentId}
          documentType={documentType}
          inspectors={inspectors}
          onMenuItems={setInspectorMenuItems}
        />
      )}
      <DocumentPanelHeader ref={ref} menuItems={menuItems} />
    </>
  )
}
