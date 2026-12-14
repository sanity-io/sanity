import {Text} from '@astryxdesign/core/Text'
import {PauseIcon} from '@sanity/icons/Pause'
import {Translate, useTranslation} from 'sanity/i18n'

import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

export function PausedScheduledDraftBanner(): React.JSX.Element {
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Banner
      tone="caution"
      icon={PauseIcon}
      content={
        <Text type="supporting" color="inherit" as="div" hasCapsize>
          <Translate t={t} i18nKey="banners.paused-scheduled-draft.text" />
        </Text>
      }
    />
  )
}
