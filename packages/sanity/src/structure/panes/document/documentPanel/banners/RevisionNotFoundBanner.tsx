import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {useFormBannersAllowed} from './bannerConditions'

/** The revision in the URL was not found. */
export function useRevisionNotFoundBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {revisionNotFound} = useDocumentPane()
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
