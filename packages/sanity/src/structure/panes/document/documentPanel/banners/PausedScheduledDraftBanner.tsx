import {PauseIcon} from '@sanity/icons/Pause'
import {Translate, useTranslation} from 'sanity/i18n'

import {Text} from '../../../../../ui-kit'
import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

export function PausedScheduledDraftBanner(): React.JSX.Element {
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Banner
      tone="caution"
      icon={PauseIcon}
      content={
        <Text size={1} as="div" trim={true} tone="caution">
          <Translate t={t} i18nKey="banners.paused-scheduled-draft.text" />
        </Text>
      }
    />
  )
}
