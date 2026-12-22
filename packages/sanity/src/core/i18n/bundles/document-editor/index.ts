import {documentEditorLocaleNamespace} from '../../localeNamespaces'
import {type LocaleResourceBundle} from '../../types'

/**
 * The US English strings of the document editor in `src/document-editor`. `prepareI18n` registers
 * them for every workspace, so the editor is translated in any tool that renders it. They live here
 * because core may not import that folder statically.
 *
 * @internal
 */
export const documentEditorUsEnglishLocaleBundle: LocaleResourceBundle = {
  locale: 'en-US',
  namespace: documentEditorLocaleNamespace,
  resources: () => import('./resources'),
}
