import {DocumentRemoveIcon} from '@sanity/icons/DocumentRemove'
import {ReadOnlyIcon} from '@sanity/icons/ReadOnly'
import {useCallback} from 'react'
import {type ReleaseDocument} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'
import {Text} from 'ui5'

import {useDocumentOperation} from '../../../../../core/hooks/useDocumentOperation'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {Banner} from './Banner'

/** The document was deleted. Restore brings back its last revision. */
export function DeletedDocumentBanner() {
  const {documentId, documentType} = useDocumentPane()
  // No `getTargetScopeId(useTargetDocumentState())` here: restoring a deleted document deliberately operates on
  // the draft/published pair, so no version scope applies.
  const {restore} = useDocumentOperation(documentId, documentType)
  const {navigateIntent} = useRouter()

  const handleRestore = useCallback(() => {
    restore.execute('lastRevision')
    navigateIntent('edit', {id: documentId, type: documentType})
  }, [documentId, documentType, navigateIntent, restore])

  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Banner
      action={{
        onClick: handleRestore,
        text: t('banners.deleted-document-banner.restore-button.text'),
      }}
      content={
        <Text size={1} weight="medium" as="div" trim={true}>
          {t('banners.deleted-document-banner.text')}
        </Text>
      }
      data-testid="deleted-document-banner"
      icon={ReadOnlyIcon}
    />
  )
}

/** The selected release is archived. */
export function ArchivedSelectedReleaseBanner({release}: {release: ReleaseDocument}) {
  const {t} = useTranslation()

  return (
    <Banner
      tone="caution"
      content={
        <Text size={1} weight="medium" as="div" trim={true} tone="caution">
          <Translate
            t={t}
            i18nKey="banners.archived-release-banner.text"
            values={{
              title: release.metadata?.title || t('release.placeholder-untitled-release'),
            }}
          />
        </Text>
      }
      data-testid="deleted-release-banner"
      icon={DocumentRemoveIcon}
    />
  )
}
