import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {TrashIcon} from '@sanity/icons/Trash'
import {
  type ReferenceSchemaType,
  isDocumentSchemaType,
  isReference,
  isReferenceSchemaType,
} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {isDev} from '../../../environment'
import {useSchema} from '../../../hooks/useSchema'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {Alert} from '../../components/Alert'
import {Details} from '../../components/Details'
import {unset} from '../../patch/patch'
import {type PatchEvent} from '../../patch/PatchEvent'
import {type FormPatch} from '../../patch/types'
import {type RenderPreviewCallback} from '../../types/renderCallback'

const styles = stylex.create({
  codeBlock: {
    minWidth: 0,
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
  detailsDescription: {
    marginBottom: primitives['--sanity-space-3'],
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  fieldName: {
    fontFamily: primitives['--sanity-font-family-mono'],
    fontSize: primitives['--sanity-font-code-1-font-size'],
    lineHeight: primitives['--sanity-font-code-1-line-height'],
  },
  section: {
    padding: primitives['--sanity-space-3'],
  },
  sectionScroll: {
    overflow: 'auto',
  },
  preview: {
    margin: primitives['--sanity-space-2'],
  },
})

type Props = {
  fieldNames: string[]
  value?: Record<string, unknown>
  onChange(patch: FormPatch): void
  onChange(patch: FormPatch[]): void
  onChange(patch: PatchEvent): void
  renderPreview: RenderPreviewCallback
  readOnly?: boolean
}

export function UnknownFields(props: Props) {
  const {fieldNames, onChange, readOnly, renderPreview, value} = props
  const fieldsLen = fieldNames.length
  const schema = useSchema()

  const referenceSchemaType = useMemo(() => {
    const schemaReferenceType = schema.get('reference')
    if (!schemaReferenceType || !isReferenceSchemaType(schemaReferenceType)) {
      return null
    }

    const documentTypes = schema
      .getTypeNames()
      .map((typeName) => schema.get(typeName))
      .filter(isDocumentSchemaType)

    if (documentTypes.length === 0) {
      return null
    }

    return {...schemaReferenceType, to: documentTypes}
  }, [schema])

  const handleUnsetClick = useCallback(
    (fieldName: any) => {
      onChange(unset([fieldName]))
    },
    [onChange],
  )

  const {t} = useTranslation()

  return (
    <Alert
      status="warning"
      title={<>{t('inputs.object.unknown-fields.warning.title', {count: fieldsLen})}</>}
    >
      <Text
        as="p"
        type="supporting"
        color="inherit"
        display="block"
        hasCapsize
        xstyle={styles.muted}
      >
        <>{t('inputs.object.unknown-fields.warning.description', {count: fieldsLen})}</>
      </Text>

      <Details
        marginTop={4}
        open={isDev}
        title={t('inputs.object.unknown-fields.warning.details.title')}
        tone="caution"
      >
        <div {...stylex.props(styles.detailsDescription)}>
          <Text
            as="p"
            type="supporting"
            color="inherit"
            display="block"
            hasCapsize
            xstyle={styles.muted}
          >
            <>{t('inputs.object.unknown-fields.warning.details.description', {count: fieldsLen})}</>
          </Text>
        </div>

        <VStack as="ul" gap={3} xstyle={styles.list}>
          {fieldNames.map((fieldName) => {
            return (
              <UnknownField
                key={fieldName}
                fieldName={fieldName}
                onUnsetClick={handleUnsetClick}
                readOnly={readOnly}
                referenceSchemaType={referenceSchemaType}
                renderPreview={renderPreview}
                value={value?.[fieldName]}
              />
            )
          })}
        </VStack>
      </Details>
    </Alert>
  )
}

function UnknownField({
  fieldName,
  onUnsetClick,
  readOnly,
  referenceSchemaType,
  renderPreview,
  value,
}: {
  fieldName: string
  onUnsetClick: (fieldName: string) => void
  readOnly?: boolean
  referenceSchemaType: ReferenceSchemaType | null
  renderPreview: RenderPreviewCallback
  value: unknown
}) {
  const handleUnsetClick = useCallback(() => {
    onUnsetClick(fieldName)
  }, [fieldName, onUnsetClick])

  const {t} = useTranslation()
  const isReferenceValue = isReference(value)
  const referenceId = isReferenceValue ? value._ref : null

  return (
    <StudioCard as="li" overflow="hidden" radius={2} shadow={1} tone="caution">
      <StudioCard padding={3} shadow={1} tone="inherit">
        <code {...stylex.props(styles.fieldName)}>{fieldName}</code>
      </StudioCard>

      {isReferenceValue && (
        <StudioCard border padding={1} radius={2} tone="default" xstyle={styles.preview}>
          {referenceSchemaType
            ? renderPreview({
                layout: 'default',
                schemaType: referenceSchemaType,
                value,
              })
            : t('inputs.object.unknown-fields.reference.preview.unavailable', {
                documentId: referenceId,
              })}
        </StudioCard>
      )}

      <div {...stylex.props(styles.section, styles.sectionScroll)}>
        <CodeBlock
          code={JSON.stringify(value, null, 2)}
          language="json"
          size="sm"
          hasCopyButton={false}
          hasLanguageLabel={false}
          xstyle={styles.codeBlock}
          width="100%"
        />
      </div>

      {readOnly && (
        <div {...stylex.props(styles.section)}>
          <Text
            as="p"
            type="supporting"
            color="inherit"
            display="block"
            hasCapsize
            xstyle={styles.muted}
          >
            <Translate t={t} i18nKey="inputs.object.unknown-fields.read-only.description" />
          </Text>
        </div>
      )}

      {!readOnly && (
        <StudioCard padding={3} shadow={1} tone="inherit">
          <Button
            icon={TrashIcon}
            mode="ghost"
            onClick={handleUnsetClick}
            size="large"
            tone="critical"
            text={t('inputs.object.unknown-fields.remove-field-button.text')}
          />
        </StudioCard>
      )}
    </StudioCard>
  )
}
