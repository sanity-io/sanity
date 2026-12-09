import {useMemo} from 'react'

import {documentEditorLocaleNamespace} from '../../core/i18n/bundles/document-editor'
import {useTranslation} from '../../core/i18n/hooks/useTranslation'
import {useValuePreview} from '../../core/preview/useValuePreview'
import {prepareForPreview} from '../../core/preview/utils/prepareForPreview'
import {isGoingToUnpublish} from '../../core/releases/util/isGoingToUnpublish'
import {useDocumentEditor} from './useDocumentEditor'

/**
 * The title of the document being edited, or the error that prevented resolving it.
 *
 * @internal
 */
export interface DocumentEditorTitle {
  error?: string
  title?: string
}

/**
 * React hook that returns the title of the document being edited.
 *
 * @internal
 */
export function useDocumentTitle(): DocumentEditorTitle {
  const {
    connectionState,
    schemaType,
    isDeleted,
    lastRevisionDocument,
    value: documentPaneValue,
    editState,
  } = useDocumentEditor()
  const {t} = useTranslation(documentEditorLocaleNamespace)

  // follows the same logic as the StructureTitle component
  const documentValue = useMemo(() => {
    if (isDeleted) return lastRevisionDocument
    return documentPaneValue
  }, [isDeleted, lastRevisionDocument, documentPaneValue])
  const subscribed = Boolean(documentValue)

  // For deleted documents, we need to handle the preview differently since useValuePreview
  // will return null for deleted documents. Instead, we directly prepare the preview
  // from the lastRevisionDocument data.
  const deletedDocumentPreview = useMemo(() => {
    if (isDeleted && lastRevisionDocument && schemaType) {
      try {
        const prepared = prepareForPreview(lastRevisionDocument, schemaType)
        return prepared
      } catch (error) {
        console.warn('Failed to prepare preview for deleted document:', error)
        return null
      }
    }
    return null
  }, [isDeleted, lastRevisionDocument, schemaType])

  const {error, value} = useValuePreview({
    // disable useValuePreview for deleted documents
    enabled: subscribed && !isDeleted,
    schemaType,
    value: documentValue,
    // Documents that are going to be unpublished need to be handled specially
    perspectiveStack: editState?.version && isGoingToUnpublish(editState?.version) ? [] : undefined,
  })

  if (connectionState === 'connecting' && !subscribed) {
    return {error: undefined, title: undefined}
  }

  // For deleted documents, use the directly prepared preview
  if (isDeleted && deletedDocumentPreview) {
    return {error: undefined, title: deletedDocumentPreview.title}
  }

  if (!value && !isDeleted) {
    return {
      error: undefined,
      title: t('panes.document-header-title.new.text', {
        schemaType: schemaType?.title || schemaType?.name,
      }),
    }
  }

  if (error) {
    return {
      error: t('panes.document-list-pane.error.text', {error: error.message}),
      title: undefined,
    }
  }

  return {error: undefined, title: value?.title}
}
