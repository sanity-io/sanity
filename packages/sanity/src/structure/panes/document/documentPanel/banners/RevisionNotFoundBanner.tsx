import {Text} from '@astryxdesign/core/Text'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {useTranslation} from 'sanity/i18n'

import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {Banner} from './Banner'

export function RevisionNotFoundBanner() {
  const {revisionNotFound} = useDocumentPane()
  const {t} = useTranslation(structureLocaleNamespace)

  if (!revisionNotFound) return null

  return (
    <Banner
      tone="caution"
      data-test-id="revision-not-found-banner"
      icon={WarningOutlineIcon}
      content={
        <Text type="supporting" color="inherit" as="div" hasCapsize>
          {t('banners.revision-not-found.description')}
        </Text>
      }
    />
  )
}
