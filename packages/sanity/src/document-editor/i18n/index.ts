import {documentEditorLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {type LocaleResourceBundle} from '../../core/i18n/types'

/**
 * The US English strings of the document editor. `prepareI18n` in core registers them for every
 * workspace, so the editor is translated in any tool that renders it.
 *
 * Core imports this file statically, so it is part of what every studio downloads before login.
 * Keep it to this definition: the strings load on demand, and nothing else of the editor may be
 * imported here.
 *
 * @internal
 */
export const documentEditorUsEnglishLocaleBundle: LocaleResourceBundle = {
  locale: 'en-US',
  namespace: documentEditorLocaleNamespace,
  resources: () => import('./resources'),
}
