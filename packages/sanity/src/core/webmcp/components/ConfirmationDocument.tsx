import {useMemo} from 'react'

import {useSchema} from '../../hooks/useSchema'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useValuePreview} from '../../preview/useValuePreview'
import {useActiveReleases} from '../../releases/store/useActiveReleases'
import {getReleaseDocumentIdFromReleaseId} from '../../releases/util/getReleaseDocumentIdFromReleaseId'
import {webmcpLocaleNamespace} from '../i18n'
import {type CapabilityDocumentSnapshot} from '../types'
import {ConfirmationDetail} from './ConfirmationDetail'

interface ConfirmationDocumentProps {
  document: CapabilityDocumentSnapshot
}

/**
 * Names the document and the version that a confirmation is about.
 *
 * @internal
 */
export const ConfirmationDocument = ({
  document: {id, type, version},
}: ConfirmationDocumentProps) => {
  const {t} = useTranslation(webmcpLocaleNamespace)
  const {t: coreT} = useTranslation()
  const {byId: releases} = useActiveReleases()
  const schemaType = useSchema().get(type)
  const {value: preview, isLoading} = useValuePreview({
    schemaType,
    value: useMemo(() => ({_id: id, _type: type}), [id, type]),
    perspectiveStack: useMemo(() => [version], [version]),
  })

  const getVersionTitle = () => {
    if (version === 'drafts') return coreT('release.chip.draft')
    if (version === 'published') return coreT('release.chip.published')
    return releases.get(getReleaseDocumentIdFromReleaseId(version))?.metadata.title || version
  }
  const untitled = isLoading ? id : coreT('preview.default.title-fallback')
  const title = typeof preview?.title === 'string' && preview.title ? preview.title : untitled

  return (
    <>
      <ConfirmationDetail label={t('confirmation.document')}>
        {title} ({schemaType?.title ?? type})
      </ConfirmationDetail>
      <ConfirmationDetail label={t('confirmation.version')}>{getVersionTitle()}</ConfirmationDetail>
    </>
  )
}
