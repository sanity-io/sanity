import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type CrossDatasetReferenceSchemaType, type CrossDatasetReferenceValue} from '@sanity/types'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {ReferenceTextSkeleton} from '../ReferenceInput/ReferenceTextSkeleton'
import {CrossDatasetReferencePreview} from './CrossDatasetReferencePreview'
import {type CrossDatasetReferenceInfo} from './types'
import {type Loadable} from './useReferenceInfo'
import {useProjectId} from './utils/useProjectId'

function JsonValue({value}: {children?: React.ReactNode; value?: unknown}) {
  return <pre>{JSON.stringify(value, null, 2)}</pre>
}

export function PreviewReferenceValue(props: {
  value: CrossDatasetReferenceValue
  showStudioUrlIcon?: boolean
  hasStudioUrl?: boolean
  type: CrossDatasetReferenceSchemaType
  referenceInfo: Loadable<CrossDatasetReferenceInfo>
}) {
  const {value, type, showStudioUrlIcon, hasStudioUrl, referenceInfo} = props
  const {t} = useTranslation()
  const projectId = useProjectId()

  if (referenceInfo.isLoading || referenceInfo.error || !referenceInfo.result) {
    return <ReferenceTextSkeleton />
  }
  const showTypeLabel = type.to.length > 1

  const refTypeName = referenceInfo.result.type
  const refType = type.to.find((toType) => toType.type === refTypeName)

  if (referenceInfo.result.availability?.available && !refType) {
    return (
      <VStack gap={2} padding={2}>
        <Text as="p" hasCapsize>
          <Translate
            t={t}
            i18nKey="inputs.reference.cross-dataset.invalid-type"
            values={{typeName: refTypeName || 'unknown'}}
            components={{JsonValue}}
            componentProps={{value}}
          />
        </Text>
      </VStack>
    )
  }

  return (
    <CrossDatasetReferencePreview
      availability={referenceInfo.result.availability}
      hasStudioUrl={hasStudioUrl}
      showStudioUrlIcon={showStudioUrlIcon}
      preview={referenceInfo.result.preview}
      refType={refType}
      projectId={projectId}
      dataset={type.dataset}
      id={value._ref}
      showTypeLabel={showTypeLabel}
    />
  )
}
