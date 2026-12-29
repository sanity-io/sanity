import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {documentEditorLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {useDocumentEditor} from '../hooks/useDocumentEditor'
import {useFormBannersAllowed} from './bannerConditions'
import {type DocumentBannerDescription} from './types'

/** The revision in the URL was not found. */
export function useRevisionNotFoundBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const {revisionNotFound} = useDocumentEditor()
  const allowed = useFormBannersAllowed()

  if (!allowed || !revisionNotFound) return null

  return {
    tone: 'caution',
    icon: WarningOutlineIcon,
    testId: 'revision-not-found-banner',
    content: (
      <Text size={1} as="div" trim={true} tone="caution">
        {t('banners.revision-not-found.description')}
      </Text>
    ),
  }
}
