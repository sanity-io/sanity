import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {type Reference, type ReferenceSchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, Fragment, type ReactNode} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {type PreviewLayoutKey} from '../../../components/previews/types'
import {useListFormat} from '../../../hooks/useListFormat'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {SanityDefaultPreview} from '../../../preview/components/SanityDefaultPreview'
import {type RenderPreviewCallback} from '../../types/renderCallback'
import {iconSizeStyles, mutedStyles} from '../arrays/common/typography'
import {ReferencePreview} from './ReferencePreview'
import {type ReferenceInfo} from './types'
import {type Loadable} from './useReferenceInfo'

const styles = stylex.create({
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  message: {
    paddingBlock: primitives['--sanity-space-2'],
  },
  padding1: {
    padding: primitives['--sanity-space-1'],
  },
  padding2: {
    padding: primitives['--sanity-space-2'],
  },
  icon: {
    margin: '-0.4375rem',
  },
  smallIcon: {
    margin: '-0.375rem',
  },
  messageText: {
    flexBasis: '0%',
    flexGrow: 1,
    marginInlineStart: primitives['--sanity-space-3'],
    minWidth: 0,
  },
  messageBody: {
    marginTop: primitives['--sanity-space-3'],
  },
})

export function PreviewReferenceValue(props: {
  layout?: PreviewLayoutKey
  referenceInfo: Loadable<ReferenceInfo>
  renderPreview: RenderPreviewCallback
  type: ReferenceSchemaType
  value: Reference
  showTypeLabel?: boolean
}) {
  const {layout = 'default', referenceInfo, renderPreview, type, value, showTypeLabel} = props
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
      <HStack align="center">
        <div {...stylex.props(styles.grow)}>
          {renderPreview({
            layout,
            schemaType: refType,
            value: stub,
            skipVisibilityCheck: true,
          })}
        </div>
        <div>
          <HStack align="center" gap={5}>
            {showTypeLabel && <Badge label={refType.title} />}
          </HStack>
        </div>
      </HStack>
    )
  }

  const availability = referenceInfo.result.availability

  const notFound = availability.reason === 'NOT_FOUND'
  const insufficientPermissions = availability.reason === 'PERMISSION_DENIED'
  if (insufficientPermissions || notFound) {
    return (
      <HStack align="center" gap={2}>
        <div {...stylex.props(styles.padding1)}>
          <HStack align="center">
            <div {...stylex.props(styles.grow, styles.message)}>
              <Text display="block" hasCapsize xstyle={mutedStyles.text}>
                {t('inputs.reference.error.document-unavailable-title')}
              </Text>
            </div>
          </HStack>
        </div>
        {insufficientPermissions || notFound ? (
          <div>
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
              <Icon
                icon={HelpCircleIcon}
                size="md"
                xstyle={[iconSizeStyles.size2, mutedStyles.text, styles.icon]}
              />
            </Tooltip>
          </div>
        ) : null}
      </HStack>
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
    <HStack>
      <Icon
        icon={MessageIcon}
        size="md"
        xstyle={[iconSizeStyles.size1, mutedStyles.text, styles.smallIcon]}
      />
      <div {...stylex.props(styles.messageText)}>
        <Text display="block" type="supporting" weight="medium" hasCapsize>
          {props.title}
        </Text>

        <div {...stylex.props(styles.messageBody)}>
          <Text as="p" type="supporting" xstyle={mutedStyles.text} hasCapsize>
            {props.children}
          </Text>
        </div>
      </div>
    </HStack>
  )
}

function InvalidType({
  declaredTypes,
  documentId,
  actualType,
}: {
  documentId: string
  actualType: string
  declaredTypes: string[]
}) {
  const {t} = useTranslation()

  return (
    <HStack align="center" justify="start">
      <div {...stylex.props(styles.padding1)}>
        <HStack align="center">
          <div {...stylex.props(styles.grow, styles.message)}>
            <Text display="block" hasCapsize xstyle={mutedStyles.text}>
              {t('inputs.reference.error.invalid-type-title')}
            </Text>
          </div>
        </HStack>
      </div>
      <div>
        <Tooltip
          portal
          content={
            <VStack gap={3}>
              <Text display="block" type="supporting" hasCapsize>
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
          <div {...stylex.props(styles.padding2)}>
            <Icon
              icon={HelpCircleIcon}
              size="md"
              xstyle={[iconSizeStyles.size2, mutedStyles.text, styles.icon]}
            />
          </div>
        </Tooltip>
      </div>
    </HStack>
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
