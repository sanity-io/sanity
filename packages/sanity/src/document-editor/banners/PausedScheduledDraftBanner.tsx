import {PauseIcon} from '@sanity/icons/Pause'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {documentEditorLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {usePausedScheduledDraft} from '../../core/singleDocRelease/hooks/usePausedScheduledDraft'
import {useDocumentEditor} from '../hooks/useDocumentEditor'
import {type DocumentBannerDescription} from './types'

/** The pane shows a scheduled draft that is paused. */
export function usePausedScheduledDraftBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const {displayed} = useDocumentEditor()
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
