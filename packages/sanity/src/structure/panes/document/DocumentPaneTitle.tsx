import {DocumentTitle} from '../../components/structureTool/StructureTitle'
import {useDocumentPane} from './useDocumentPane'

/**
 * Sets the browser title from the document pane's displayed document.
 */
export function DocumentPaneTitle() {
  const {displayed, isDeleted, ready, schemaType} = useDocumentPane()

  return (
    <DocumentTitle
      displayed={displayed}
      isDeleted={isDeleted}
      ready={ready}
      schemaType={schemaType}
    />
  )
}
