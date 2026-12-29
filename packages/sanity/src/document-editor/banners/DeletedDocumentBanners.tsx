import {DocumentRemoveIcon} from '@sanity/icons/DocumentRemove'
import {ReadOnlyIcon} from '@sanity/icons/ReadOnly'
import {useCallback, useState} from 'react'
import {usePerspective} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'
import {Text} from 'ui5'

import {useDocumentOperation} from '../../core/hooks/useDocumentOperation'
import {documentEditorLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {useDocumentEditor} from '../hooks/useDocumentEditor'
import {BannerAction} from './Banner'
import {getArchivedSelectedRelease, useFormBannersAllowed, useIsFormView} from './bannerConditions'
import {type DocumentBannerDescription} from './types'

/**
 * The document was deleted. Restore brings back its last revision. It does not wait for the
 * permissions: the banners below it do not either, so waiting would let one of them show first.
 */
export function useDeletedDocumentBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const {isDeleted, isDeleting, ready} = useDocumentEditor()
  const {selectedPerspective} = usePerspective()
  const isFormView = useIsFormView()

  if (
    !isFormView ||
    !ready ||
    getArchivedSelectedRelease(selectedPerspective) ||
    !isDeleted ||
    isDeleting
  ) {
    return null
  }

  return {
    icon: ReadOnlyIcon,
    testId: 'deleted-document-banner',
    content: (
      <Text size={1} weight="medium" as="div" trim={true}>
        {t('banners.deleted-document-banner.text')}
      </Text>
    ),
    action: <RestoreDocumentAction />,
  }
}

function RestoreDocumentAction() {
  const {documentId, documentType} = useDocumentEditor()
  // No `getTargetScopeId(useTargetDocumentState())` here: restoring a deleted document deliberately operates on
  // the draft/published pair, so no version scope applies.
  const {restore} = useDocumentOperation(documentId, documentType)
  const {navigateIntent} = useRouter()
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const [isRestoring, setIsRestoring] = useState(false)

  const handleRestore = useCallback(async () => {
    setIsRestoring(true)
    const outcome = await restore.executeAsync('lastRevision')
    setIsRestoring(false)

    if (outcome.type === 'success') {
      navigateIntent('edit', {id: documentId, type: documentType})
    }
  }, [documentId, documentType, navigateIntent, restore])

  return (
    <BannerAction
      disabled={isRestoring || Boolean(restore.disabled)}
      onClick={handleRestore}
      text={t('banners.deleted-document-banner.restore-button.text')}
    />
  )
}

/** The selected release is archived. */
export function useArchivedSelectedReleaseBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation()
  const {ready} = useDocumentEditor()
  const {selectedPerspective} = usePerspective()
  const allowed = useFormBannersAllowed()
  const release = getArchivedSelectedRelease(selectedPerspective)

  if (!allowed || !ready || !release) return null

  return {
    tone: 'caution',
    icon: DocumentRemoveIcon,
    testId: 'deleted-release-banner',
    content: (
      <Text size={1} weight="medium" as="div" trim={true} tone="caution">
        <Translate
          t={t}
          i18nKey="banners.archived-release-banner.text"
          values={{
            title: release.metadata?.title || t('release.placeholder-untitled-release'),
          }}
        />
      </Text>
    ),
  }
}
