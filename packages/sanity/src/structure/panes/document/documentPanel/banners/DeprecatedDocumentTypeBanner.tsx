import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {isDeprecatedSchemaType} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {useFormBannersAllowed} from './bannerConditions'

/** The document's schema type is deprecated, for the reason the type gives. */
export function useDeprecatedDocumentTypeBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {schemaType} = useDocumentPane()
  const allowed = useFormBannersAllowed()

  if (!allowed || !isDeprecatedSchemaType(schemaType)) return null

  return {
    icon: ErrorOutlineIcon,
    testId: 'deprecated-document-type-banner',
    content: (
      <Text size={1} weight="medium" as="div" trim={true}>
        <Translate t={t} i18nKey="banners.deprecated-document-type-banner.text" />{' '}
        {schemaType.deprecated.reason}
      </Text>
    ),
  }
}
