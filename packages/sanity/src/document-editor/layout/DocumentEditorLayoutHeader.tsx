import {type RefAttributes, type RefObject, useEffect, useMemo, useState} from 'react'
import {useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'

import {useCompareVersionsMenuItem} from '../../core/diffView/hooks/useCompareVersionsMenuItem'
import {documentEditorLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {DocumentPanelHeader} from '../header/DocumentPanelHeader'
import {useDocumentEditor} from '../hooks/useDocumentEditor'
import {
  DocumentInspectorMenuItemsResolver,
  type DocumentInspectorMenuItems,
} from '../inspectors/DocumentInspectorMenuItemsResolver'
import {type PaneMenuItem} from '../paneMenuNodes'
import {getMenuItems} from './menuItems'

interface DocumentEditorLayoutHeaderProps {
  /** Receives the menu items, for the layout's keyboard shortcuts. */
  menuItemsRef: RefObject<PaneMenuItem[]>
}

/**
 * Resolves the document menu items and renders the header with them. The inspector menu items
 * change while the user edits (validation, for one), so their state lives here, where a change only
 * renders the header, not the whole document layout.
 */
export function DocumentEditorLayoutHeader(
  props: DocumentEditorLayoutHeaderProps & RefAttributes<HTMLDivElement>,
) {
  const {menuItemsRef, ref} = props
  const {documentId, documentType, host, inspector, inspectors, previewUrl, value} =
    useDocumentEditor()
  const {stickyParams} = useRouter()
  const {features} = host
  const {t} = useTranslation(documentEditorLocaleNamespace)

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
