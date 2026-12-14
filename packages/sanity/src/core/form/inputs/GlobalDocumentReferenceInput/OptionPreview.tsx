import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type GlobalDocumentReferenceSchemaType} from '@sanity/types'
import {type ReactNode} from 'react'
import {type Observable} from 'rxjs'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Alert} from '../../components/Alert'
import {mutedStyles} from '../arrays/common/typography'
import {ReferenceTextSkeleton} from '../ReferenceInput/ReferenceTextSkeleton'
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
    return <ReferenceTextSkeleton />
  }

  if (error) {
    return (
      <VStack gap={2} padding={1}>
        <Alert title={t('inputs.reference.error.failed-to-load-document-title')}>
          <Text display="block" type="supporting" hasCapsize xstyle={mutedStyles.text}>
            {error.message}
          </Text>
        </Alert>
      </VStack>
    )
  }

  if (!referenceInfo) {
    return null
  }

  if (referenceInfo.availability?.reason === 'PERMISSION_DENIED') {
    return (
      <VStack gap={2} padding={1}>
        {t('inputs.reference.error.missing-read-permissions-description')}
      </VStack>
    )
  }

  const refType = props.referenceType.to.find((toEntry) => toEntry.type === referenceInfo.type)
  if (!refType) {
    return (
      <VStack gap={2} padding={1}>
        {t('inputs.reference.error.invalid-search-result-type-title', {
          returnedType: referenceInfo.type,
        })}
      </VStack>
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
