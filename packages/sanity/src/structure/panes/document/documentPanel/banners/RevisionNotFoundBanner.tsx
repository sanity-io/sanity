import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

/** The revision in the URL was not found. */
export function RevisionNotFoundBanner() {
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Banner
      tone="caution"
      data-test-id="revision-not-found-banner"
      icon={WarningOutlineIcon}
      content={
        <Text size={1} as="div" trim={true} tone="caution">
          {t('banners.revision-not-found.description')}
        </Text>
      }
    />
  )
}
