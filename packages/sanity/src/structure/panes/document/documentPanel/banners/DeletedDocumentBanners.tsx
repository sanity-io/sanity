import {DocumentRemoveIcon} from '@sanity/icons/DocumentRemove'
import {ReadOnlyIcon} from '@sanity/icons/ReadOnly'
import {useCallback} from 'react'
import {usePerspective} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'
import {Text} from 'ui5'

import {useDocumentOperation} from '../../../../../core/hooks/useDocumentOperation'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {BannerAction} from './Banner'
import {
  getArchivedSelectedRelease,
  useFormBannersAllowed,
  useIsFormView,
  useNewDocumentDestinationReason,
} from './bannerConditions'
import {type DocumentBannerDescription} from './types'

/**
 * The document was deleted. Restore brings back its last revision. It shows before the
 * permissions have loaded when a new document destination must be chosen too: in the published
 * perspective, Restore is the only way back to a document that only ever existed as published.
 */
export function useDeletedDocumentBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {isDeleted, isDeleting, ready, isPermissionsLoading} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const isFormView = useIsFormView()
  const mustChooseDestination = useNewDocumentDestinationReason() !== undefined

  if (
    !isFormView ||
    (isPermissionsLoading && !mustChooseDestination) ||
    !ready ||
    getArchivedSelectedRelease(selectedPerspective) ||
    !isDeleted ||
    isDeleting
  ) {
    return null
  }

  return {
    id: 'deleted-document',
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
  const {documentId, documentType} = useDocumentPane()
  // No `getTargetScopeId(useTargetDocumentState())` here: restoring a deleted document deliberately operates on
  // the draft/published pair, so no version scope applies.
  const {restore} = useDocumentOperation(documentId, documentType)
  const {navigateIntent} = useRouter()
  const {t} = useTranslation(structureLocaleNamespace)

  const handleRestore = useCallback(() => {
    restore.execute('lastRevision')
    navigateIntent('edit', {id: documentId, type: documentType})
  }, [documentId, documentType, navigateIntent, restore])

  return (
    <BannerAction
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
    id: 'archived-selected-release',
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
