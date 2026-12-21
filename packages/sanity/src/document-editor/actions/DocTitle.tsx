import {type SanityDocumentLike} from '@sanity/types'
import {useTranslation} from 'sanity/i18n'

import {useSchema} from '../../core/hooks/useSchema'
import {documentEditorLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {useDocumentTitle} from '../hooks/useDocumentTitle'

export interface DocTitleProps {
  document: SanityDocumentLike
}

export function DocTitle(props: DocTitleProps) {
  const {document: documentValue} = props
  const schema = useSchema()
  const schemaType = schema.get(documentValue._type)
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const {title} = useDocumentTitle()

  if (!schemaType) {
    return <code>{t('doc-title.unknown-schema-type.text', {schemaType: documentValue._type})}</code>
  }

  return (
    <>
      {title || (
        <span style={{color: 'var(--card-muted-fg-color)'}}>{t('doc-title.fallback.text')}</span>
      )}
    </>
  )
}
