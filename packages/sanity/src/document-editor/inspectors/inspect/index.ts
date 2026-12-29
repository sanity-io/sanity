import {JsonIcon} from '@sanity/icons/Json'
import {type DocumentInspector} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {createLazyComponent} from '../../../core/components/lazy/createLazyComponent'
import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {INSPECT_INSPECTOR_NAME} from '../../constants'

const InspectInspectorLazy = createLazyComponent(() => import('./InspectInspector.lazy'))

const INSPECT_HOTKEYS = ['Ctrl', 'Alt', 'I']

export const inspectInspector: DocumentInspector = {
  name: INSPECT_INSPECTOR_NAME,
  useMenuItem: () => {
    const {t} = useTranslation(documentEditorLocaleNamespace)

    return {
      hotkeys: INSPECT_HOTKEYS,
      icon: JsonIcon,
      title: t('document-inspector.menu-item.title'),
    }
  },
  component: InspectInspectorLazy,
}
