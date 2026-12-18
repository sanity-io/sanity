import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

/** Editing the draft overrides the document's scheduled draft (see `isScheduledDraftOverridden`). */
export function ScheduledDraftOverrideBanner(): React.JSX.Element {
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Banner
      tone="caution"
      icon={WarningOutlineIcon}
      content={
        <Text size={1} as="div" trim={true} tone="caution">
          <Translate t={t} i18nKey="banners.scheduled-draft-override-banner.text" />
        </Text>
      }
    />
  )
}
