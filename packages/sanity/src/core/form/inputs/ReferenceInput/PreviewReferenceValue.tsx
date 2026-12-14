import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {type Reference, type ReferenceSchemaType} from '@sanity/types'
import {Badge, Box, Flex, Icon, Text, type TextProps, VStack} from '@sanity/ui'
import {type ComponentType, Fragment, type ReactNode} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {type PreviewLayoutKey} from '../../../components/previews/types'
import {useListFormat} from '../../../hooks/useListFormat'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {SanityDefaultPreview} from '../../../preview/components/SanityDefaultPreview'
import {type RenderPreviewCallback} from '../../types/renderCallback'
import {ReferencePreview} from './ReferencePreview'
import {type ReferenceInfo} from './types'
import {type Loadable} from './useReferenceInfo'

export function PreviewReferenceValue(props: {
  layout?: PreviewLayoutKey
  referenceInfo: Loadable<ReferenceInfo>
  renderPreview: RenderPreviewCallback
  type: ReferenceSchemaType
  value: Reference
  showTypeLabel?: boolean
  tone?: TextProps['tone']
}) {
  const {layout = 'default', referenceInfo, renderPreview, type, value, showTypeLabel, tone} = props
  const {t} = useTranslation()

  // Treat missing result as loading — EMPTY_STATE and deferred lag can yield
  // isLoading:false with result:undefined while value._ref is already set.
  if (referenceInfo.isLoading || referenceInfo.error || !referenceInfo.result) {
    return <SanityDefaultPreview isPlaceholder layout={layout} />
  }

  // Special handling for "create refs in place"
  // When a reference is created in place, the newly created document may not yet exist (or may have been deleted)
  // This is a completely valid case, and we handle it by showing the preview for the referenced type
  if (referenceInfo.result?.availability.reason === 'NOT_FOUND' && value._strengthenOnPublish) {
    const refType = type.to.find((toType) => toType.name === value?._strengthenOnPublish?.type)
    if (!refType) {
      // This means that the reference document type (specified by _strengthenOnPublish.type)
      // is not valid according to schema
      return (
        <InvalidType
          documentId={value._ref}
          actualType={value._strengthenOnPublish?.type}
          declaredTypes={type.to.map((toType) => toType.name)}
          tone={tone}
        />
      )
    }

    // todo: figure out whether this check is necessary (can value._strengthenOnPublish.type ever be missing)
    const stub = value._strengthenOnPublish?.type
      ? {
          _id: value._ref,
          _type: value._strengthenOnPublish?.type,
        }
      : value

    return (
      <Flex alignItems="center">
        <Box flexBasis="0%" flexGrow={1}>
          {renderPreview({
            layout,
            schemaType: refType,
            value: stub,
            skipVisibilityCheck: true,
          })}
        </Box>
        <Box>
          <Flex alignItems="center" flexWrap="wrap" gap={4}>
            {showTypeLabel && <Badge text={refType.title} />}
          </Flex>
        </Box>
      </Flex>
    )
  }

  const availability = referenceInfo.result.availability

  const notFound = availability.reason === 'NOT_FOUND'
  const insufficientPermissions = availability.reason === 'PERMISSION_DENIED'
  if (insufficientPermissions || notFound) {
    return (
      <Flex alignItems="center" flexWrap="wrap" gap={2}>
        <Box padding={1}>
          <Flex alignItems="center">
            <Box flexBasis="0%" flexGrow={1} paddingY={2}>
              <Text muted as="div" trim={true} tone={tone}>
                {t('inputs.reference.error.document-unavailable-title')}
              </Text>
            </Box>
          </Flex>
        </Box>
        {insufficientPermissions || notFound ? (
          <Box>
            <Tooltip
              portal
              content={
                notFound ? (
                  <UnavailableMessage
                    title={t('inputs.reference.error.nonexistent-document-title')}
                    icon={HelpCircleIcon}
                  >
                    <Translate
                      i18nKey="inputs.reference.error.nonexistent-document-description"
                      t={t}
                      values={{documentId: value._ref}}
                    />
                  </UnavailableMessage>
                ) : (
                  <UnavailableMessage
                    title={t('inputs.reference.error.missing-read-permissions-title')}
                    icon={AccessDeniedIcon}
                  >
                    {t('inputs.reference.error.missing-read-permissions-description')}
                  </UnavailableMessage>
                )
              }
            >
              <Icon icon={HelpCircleIcon} muted style={{margin: '-0.4375rem'}} />
            </Tooltip>
          </Box>
        ) : null}
      </Flex>
    )
  }

  const refTypeName = referenceInfo.result?.type
  const refType = type.to.find((toType) => toType.name === refTypeName)

  if (!refType) {
    return (
      <InvalidType
        documentId={value._ref}
        // note: a missing refTypeName here means the document is either loading, doesn't exist or is unreadable by current role.
        // These states should already have been covered by earlier checks
        // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals
        actualType={refTypeName || '<unknown>'}
        declaredTypes={type.to.map((toType) => toType.name)}
        tone={tone}
      />
    )
  }

  return (
    <ReferencePreview
      id={value._ref}
      layout={layout}
      refType={refType}
      renderPreview={renderPreview}
      showTypeLabel={showTypeLabel}
      quietVersionsStatus
    />
  )
}

function UnavailableMessage(props: {icon: ComponentType; children: ReactNode; title: ReactNode}) {
  const MessageIcon = props.icon
  return (
    <Flex>
      <Icon size={1} icon={MessageIcon} muted style={{margin: '-0.375rem'}} />
      <Box flexBasis="0%" flexGrow={1} marginLeft={3}>
        <Text size={1} weight="medium" as="div" trim={true}>
          {props.title}
        </Text>

        <Box marginTop={3}>
          <Text as="p" muted size={1} trim={true}>
            {props.children}
          </Text>
        </Box>
      </Box>
    </Flex>
  )
}

function InvalidType({
  declaredTypes,
  documentId,
  actualType,
  tone,
}: {
  documentId: string
  actualType: string
  declaredTypes: string[]
  tone?: TextProps['tone']
}) {
  const {t} = useTranslation()

  return (
    <Flex alignItems="center" justifyContent="flex-start">
      <Box padding={1}>
        <Flex alignItems="center">
          <Box flexBasis="0%" flexGrow={1} paddingY={2}>
            <Text muted as="div" trim={true} tone={tone}>
              {t('inputs.reference.error.invalid-type-title')}
            </Text>
          </Box>
        </Flex>
      </Box>
      <Box>
        <Tooltip
          portal
          content={
            <VStack gap={3}>
              <Text size={1} as="div" trim={true}>
                <Translate
                  t={t}
                  i18nKey="inputs.reference.error.invalid-type-description"
                  values={{documentId, actualType}}
                  components={{AllowedTypes}}
                  componentProps={{declaredTypes}}
                />
              </Text>
            </VStack>
          }
        >
          <Box padding={2}>
            <Icon icon={HelpCircleIcon} muted style={{margin: '-0.4375rem'}} />
          </Box>
        </Tooltip>
      </Box>
    </Flex>
  )
}

function AllowedTypes({declaredTypes}: {children?: ReactNode; declaredTypes?: string[]}) {
  return <HumanizedList values={declaredTypes || []} />
}

function HumanizedList(props: {values: string[]}) {
  const listFormat = useListFormat({type: 'disjunction'})
  const parts = listFormat.formatToParts(props.values)
  return (
    <Fragment>
      {parts.map((segment) =>
        segment.type === 'element' ? (
          <code key={segment.value}>{segment.value}</code>
        ) : (
          segment.value
        ),
      )}
    </Fragment>
  )
}
