import {documentEditorLocaleNamespace} from '../../localeNamespaces'
import {type LocaleResourceBundle} from '../../types'

/**
 * The US English strings of the document editor in `src/document-editor`. Core may not import that
 * folder, so the strings live here, and each plugin that renders the editor registers this bundle.
 *
 * @internal
 */
export const documentEditorUsEnglishLocaleBundle: LocaleResourceBundle = {
  locale: 'en-US',
  namespace: documentEditorLocaleNamespace,
  resources: () => import('./resources'),
}
