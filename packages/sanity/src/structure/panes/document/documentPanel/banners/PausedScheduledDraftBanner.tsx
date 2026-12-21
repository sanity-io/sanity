import {PauseIcon} from '@sanity/icons/Pause'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {usePausedScheduledDraft} from '../../../../../core/singleDocRelease/hooks/usePausedScheduledDraft'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'

/** The pane shows a scheduled draft that is paused. */
export function usePausedScheduledDraftBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {displayed} = useDocumentPane()
  const {isPaused} = usePausedScheduledDraft()

  if (!isPaused || !displayed?._id) return null

  return {
    tone: 'caution',
    icon: PauseIcon,
    content: (
      <Text size={1} as="div" trim={true} tone="caution">
        <Translate t={t} i18nKey="banners.paused-scheduled-draft.text" />
      </Text>
    ),
  }
}
