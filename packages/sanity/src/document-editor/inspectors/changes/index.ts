import {RestoreIcon} from '@sanity/icons/Restore'
import {type DocumentInspector} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {createLazyComponent} from '../../../core/components/lazy/createLazyComponent'
import {HISTORY_INSPECTOR_NAME} from '../../constants'
import {useDocumentEditorInfo} from '../../hooks/useDocumentEditorInfo'

const ChangesTabsLazy = createLazyComponent(() => import('./ChangesTabs.lazy'))

export const changesInspector: DocumentInspector = {
  name: HISTORY_INSPECTOR_NAME,
  useMenuItem: () => {
    const {features} = useDocumentEditorInfo().host
    const {t} = useTranslation()

    return {
      hidden: !features.reviewChanges,
      icon: RestoreIcon,
      title: t('changes.title'),
    }
  },
  component: ChangesTabsLazy,
  onClose: ({params}) => ({
    params: {
      ...params,
      since: undefined,
      rev: undefined,
      changesInspectorTab: undefined,
      historyVersion: undefined,
    },
  }),
  onOpen: ({params}) => ({params: {...params, since: '@lastPublished'}}),
}
