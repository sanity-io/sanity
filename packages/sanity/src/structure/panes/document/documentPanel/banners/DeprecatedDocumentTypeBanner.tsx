import {Text} from '@astryxdesign/core/Text'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {isDeprecatedSchemaType} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'

import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPaneInfo} from '../../useDocumentPaneInfo'
import {Banner} from './Banner'

export function DeprecatedDocumentTypeBanner() {
  const {schemaType} = useDocumentPaneInfo()
  const {t} = useTranslation(structureLocaleNamespace)

  if (!isDeprecatedSchemaType(schemaType)) {
    return null
  }

  return (
    <Banner
      content={
        <Text type="supporting" color="inherit" weight="medium" as="div" hasCapsize>
          <Translate t={t} i18nKey="banners.deprecated-document-type-banner.text" />{' '}
          {schemaType.deprecated.reason}
        </Text>
      }
      data-testid="deprecated-document-type-banner"
      icon={ErrorOutlineIcon}
    />
  )
}
