import {type CrossDatasetReferenceSchemaType, type CrossDatasetReferenceValue} from '@sanity/types'
import {Text, Flex, type TextProps} from '@sanity/ui'

import {TextSkeleton} from '../../../../ui-components/skeleton/TextSkeleton'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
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
  tone?: TextProps['tone']
}) {
  const {value, type, showStudioUrlIcon, hasStudioUrl, referenceInfo, tone} = props
  const {t} = useTranslation()
  const projectId = useProjectId()

  if (referenceInfo.isLoading || referenceInfo.error || !referenceInfo.result) {
    return (
      <Flex gap={2} padding={1} flexDirection="column">
        <TextSkeleton maxWidth="320px" radius={1} animated={!referenceInfo.error} />
        <TextSkeleton maxWidth="200px" radius={1} size={1} animated={!referenceInfo.error} />
      </Flex>
    )
  }
  const showTypeLabel = type.to.length > 1

  const refTypeName = referenceInfo.result.type
  const refType = type.to.find((toType) => toType.type === refTypeName)

  if (referenceInfo.result.availability?.available && !refType) {
    return (
      <Flex gap={2} padding={2} flexDirection="column">
        <Text as="p" trim={true} tone={tone}>
          <Translate
            t={t}
            i18nKey="inputs.reference.cross-dataset.invalid-type"
            values={{typeName: refTypeName || 'unknown'}}
            components={{JsonValue}}
            componentProps={{value}}
          />
        </Text>
      </Flex>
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
      tone={tone}
    />
  )
}
