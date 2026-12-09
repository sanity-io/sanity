import {DocumentsIcon} from '@sanity/icons/Documents'
import {type DocumentInspector} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {createLazyComponent} from '../../../../../core/components/lazy/createLazyComponent'
import {DOCUMENT_GROUP_INSPECTOR_NAME} from '../../constants'

const DocumentGroupInspectorLazy = createLazyComponent(
  () => import('./DocumentGroupInspector.lazy'),
)

export const documentGroupInspector: DocumentInspector = {
  name: DOCUMENT_GROUP_INSPECTOR_NAME,
  useMenuItem: () => {
    const {t} = useTranslation()

    // The menu item opens the panel, so it carries the panel's name and the icon of the bottom
    // bar's Manage versions button. "Manage versions" stays the name of that button only.
    return {
      icon: DocumentsIcon,
      title: t('document-group-inventory.panel-title'),
    }
  },
  component: DocumentGroupInspectorLazy,
}
