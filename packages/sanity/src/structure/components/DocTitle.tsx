import {type SanityDocumentLike} from '@sanity/types'
import {useTranslation} from 'sanity/i18n'

import {useSchema} from '../../core/hooks/useSchema'
import {useDocumentTitle} from '../../document-editor/hooks/useDocumentTitle'
import {structureLocaleNamespace} from '../i18n'

export interface DocTitleProps {
  document: SanityDocumentLike
}

export function DocTitle(props: DocTitleProps) {
  const {document: documentValue} = props
  const schema = useSchema()
  const schemaType = schema.get(documentValue._type)
  const {t} = useTranslation(structureLocaleNamespace)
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
