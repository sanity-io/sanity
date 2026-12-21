import {type DocumentBadgeComponent} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {getPublishedId} from '../../../core/util/draftUtils'

/** @internal */
export const useSingletonBadge: DocumentBadgeComponent = ({id}) => {
  const {t} = useTranslation(documentEditorLocaleNamespace)

  return {
    label: t('document.singleton.label'),
    title: t('document.singleton.details', {documentGroupId: getPublishedId(id)}),
  }
}

useSingletonBadge.displayName = 'SingletonBadge'
