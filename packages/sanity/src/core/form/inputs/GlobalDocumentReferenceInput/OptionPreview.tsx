import {type GlobalDocumentReferenceSchemaType} from '@sanity/types'
import {Text, Flex} from '@sanity/ui'
import {type ReactNode} from 'react'
import {type Observable} from 'rxjs'

import {TextSkeleton} from '../../../../ui-components/skeleton/TextSkeleton'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Alert} from '../../components/Alert'
import {GlobalDocumentReferencePreview} from './GlobalDocumentReferencePreview'
import {type GlobalDocumentReferenceInfo} from './types'
import {useReferenceInfo} from './useReferenceInfo'

/**
 * Used to preview a referenced type
 * Takes as props the referenced document, the reference type and a hook to subscribe to
 * in order to listen for the reference info
 *
 * @internal
 */
export function OptionPreview(props: {
  document: {_id: string; _type: string}
  referenceType: GlobalDocumentReferenceSchemaType
  getReferenceInfo: (doc: {_id: string; _type?: string}) => Observable<GlobalDocumentReferenceInfo>
}): ReactNode {
  const {
    isLoading,
    result: referenceInfo,
    error,
  } = useReferenceInfo(props.document, props.getReferenceInfo)
  const {t} = useTranslation()

  if (isLoading) {
    return (
      <Flex gap={2} padding={1} flexDirection="column">
        <TextSkeleton maxWidth="320px" radius={1} animated />
        <TextSkeleton maxWidth="200px" radius={1} size={1} animated />
      </Flex>
    )
  }

  if (error) {
    return (
      <Flex gap={2} padding={1} flexDirection="column">
        <Alert title={t('inputs.reference.error.failed-to-load-document-title')}>
          <Text muted size={1} as="div" trim={true} tone="caution">
            {error.message}
          </Text>
        </Alert>
      </Flex>
    )
  }

  if (!referenceInfo) {
    return null
  }

  if (referenceInfo.availability?.reason === 'PERMISSION_DENIED') {
    return (
      <Flex gap={2} padding={1} flexDirection="column">
        {t('inputs.reference.error.missing-read-permissions-description')}
      </Flex>
    )
  }

  const refType = props.referenceType.to.find((toEntry) => toEntry.type === referenceInfo.type)
  if (!refType) {
    return (
      <Flex gap={2} padding={1} flexDirection="column">
        {t('inputs.reference.error.invalid-search-result-type-title', {
          returnedType: referenceInfo.type,
        })}
      </Flex>
    )
  }
  return (
    referenceInfo &&
    refType && (
      <GlobalDocumentReferencePreview
        id={referenceInfo.id}
        availability={referenceInfo.availability}
        preview={referenceInfo.preview}
        refType={refType}
        resourceType={props.referenceType.resourceType}
        resourceId={props.referenceType.resourceId}
        showTypeLabel={props.referenceType.to.length > 1}
      />
    )
  )
}
