import {DocumentRemoveIcon} from '@sanity/icons/DocumentRemove'
import {ReadOnlyIcon} from '@sanity/icons/ReadOnly'
import {useCallback, useState} from 'react'
import {filter, firstValueFrom} from 'rxjs'
import {usePerspective} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'
import {Text} from 'ui5'

import {useDocumentOperation} from '../../../../../core/hooks/useDocumentOperation'
import {useDocumentStore} from '../../../../../core/store/datastores'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {BannerAction} from './Banner'
import {getArchivedSelectedRelease, useFormBannersAllowed, useIsFormView} from './bannerConditions'
import {type DocumentBannerDescription} from './types'

/**
 * The document was deleted. Restore brings back its last revision. It does not wait for the
 * permissions: the banners below it do not either, so waiting would let one of them show first.
 */
export function useDeletedDocumentBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {isDeleted, isDeleting, ready} = useDocumentPane()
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
  const documentStore = useDocumentStore()
  const {documentId, documentType} = useDocumentPane()
  // No `getTargetScopeId(useTargetDocumentState())` here: restoring a deleted document deliberately operates on
  // the draft/published pair, so no version scope applies.
  const {restore} = useDocumentOperation(documentId, documentType)
  const {navigateIntent} = useRouter()
  const {t} = useTranslation(structureLocaleNamespace)
  const [isRestoring, setIsRestoring] = useState(false)

  const handleRestore = useCallback(async () => {
    setIsRestoring(true)

    // Resolving the intent can unmount every document pane (it does for a singleton), and an
    // operation is cancelled when nothing listens to it anymore. So listen before executing, and
    // navigate only once the document is restored.
    const restoreEvent = firstValueFrom(
      documentStore.pair
        .operationEvents(documentId, documentType)
        .pipe(filter((event) => event.op === 'restore')),
    )
    restore.execute('lastRevision')

    const {type} = await restoreEvent
    setIsRestoring(false)
    if (type === 'success') {
      navigateIntent('edit', {id: documentId, type: documentType})
    }
  }, [documentId, documentStore.pair, documentType, navigateIntent, restore])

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
  const {ready} = useDocumentPane()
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
