import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

/** The document's schema type is deprecated, for the `reason` the type gives. */
export function DeprecatedDocumentTypeBanner({reason}: {reason: string}) {
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Banner
      content={
        <Text size={1} weight="medium" as="div" trim={true}>
          <Translate t={t} i18nKey="banners.deprecated-document-type-banner.text" /> {reason}
        </Text>
      }
      data-testid="deprecated-document-type-banner"
      icon={ErrorOutlineIcon}
    />
  )
}
