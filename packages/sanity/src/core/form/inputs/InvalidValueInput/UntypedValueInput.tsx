import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Heading} from '@astryxdesign/core/Heading'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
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
import {ColumnsGrid} from '../../components/layout/ColumnsGrid'
import {setIfMissing, unset} from '../../patch/patch'
import {PatchEvent} from '../../patch/PatchEvent'

const styles = stylex.create({
  codeBlock: {
    minWidth: 0,
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
  jsonTitle: {
    color: 'var(--card-fg-color)',
    fontSize: primitives['--sanity-font-text-1-font-size'],
    lineHeight: primitives['--sanity-font-text-1-line-height'],
  },
})

interface UntypedValueInputProps {
  validTypes: string[]
  value: Record<string, unknown>
  onChange: (event: PatchEvent, value?: Record<string, unknown>) => void
}

function SetMissingTypeButton({
  value,
  targetType,
  onChange,
}: {
  value: Record<string, unknown>
  targetType: string
  onChange: UntypedValueInputProps['onChange']
}) {
  const itemValue = useMemo(() => ({...value, _type: targetType}), [targetType, value])

  const handleClick = useCallback(
    () => onChange(PatchEvent.from(setIfMissing(targetType, ['_type'])), itemValue),
    [itemValue, onChange, targetType],
  )

  const {t} = useTranslation()

  return (
    <Button
      onClick={handleClick}
      text={t('inputs.untyped-value.convert-button.text', {
        targetType: targetType,
      })}
    />
  )
}

function UnsetItemButton({
  value,
  onChange,
  validTypes,
}: {
  value: Record<string, unknown>
  validTypes: string[]
  onChange: UntypedValueInputProps['onChange']
}) {
  // Doesn't matter which `_type` we use as long as it's allowed by the array
  const itemValue = useMemo(() => ({...value, _type: validTypes[0]}), [validTypes, value])

  const handleClick = useCallback(
    () => onChange(PatchEvent.from(unset()), itemValue),
    [itemValue, onChange],
  )

  const {t} = useTranslation()

  return (
    <Button
      onClick={handleClick}
      tone="critical"
      text={t('inputs.untyped-value.unset-item-button.text')}
    />
  )
}

/**
 * When the value does not have an `_type` property,
 * but the schema has a named type
 */
export function UntypedValueInput({validTypes, value, onChange}: UntypedValueInputProps) {
  const schema = useSchema()
  const isSingleValidType = validTypes.length === 1
  const isHoistedType = schema.has(validTypes[0])

  const {t} = useTranslation()

  return (
    <Alert
      status="warning"
      title={
        <>
          <Translate t={t} i18nKey="inputs.untyped-value.title" />
        </>
      }
    >
      <Details open={isDev} title={t('inputs.untyped-value.details.title')} tone="caution">
        <VStack gap={3}>
          <Text
            as="p"
            type="supporting"
            color="inherit"
            display="block"
            hasCapsize
            xstyle={styles.muted}
          >
            <Translate t={t} i18nKey="inputs.untyped-value.description" />
          </Text>

          {isSingleValidType && !isHoistedType && (
            <Text
              as="p"
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.muted}
            >
              <Translate t={t} i18nKey="inputs.untyped-value.details.description" />
            </Text>
          )}

          {!isSingleValidType && (
            <Text
              as="p"
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.muted}
            >
              {t('inputs.untyped-value.details.multi-type-description')}
            </Text>
          )}

          {!isSingleValidType && (
            <VStack as="ul" gap={2}>
              {validTypes.map((validType) => (
                <li key={validType}>
                  <Text
                    type="supporting"
                    color="inherit"
                    display="block"
                    hasCapsize
                    xstyle={styles.muted}
                  >
                    <code>{validType}</code>
                  </Text>
                </li>
              ))}
            </VStack>
          )}

          <VStack gap={2}>
            <Heading level={4} weight="medium" color="inherit" hasCapsize xstyle={styles.jsonTitle}>
              {t('inputs.untyped-value.details.json-dump-prefix')}
            </Heading>

            <CodeBlock
              code={JSON.stringify(value, null, 2)}
              language="json"
              hasCopyButton={false}
              hasLanguageLabel={false}
              xstyle={styles.codeBlock}
              width="100%"
            />
          </VStack>

          <ColumnsGrid columns={[1, 2, 2]} gap={1}>
            {isSingleValidType && (
              <SetMissingTypeButton onChange={onChange} targetType={validTypes[0]} value={value} />
            )}

            <UnsetItemButton onChange={onChange} validTypes={validTypes} value={value} />
          </ColumnsGrid>
        </VStack>
      </Details>
    </Alert>
  )
}
