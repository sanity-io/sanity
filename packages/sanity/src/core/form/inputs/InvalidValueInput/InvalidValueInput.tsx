import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import isPlainObject from 'lodash-es/isPlainObject.js'
import {useCallback, useImperativeHandle, useMemo, type RefAttributes} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {isDev} from '../../../environment'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {Alert} from '../../components/Alert'
import {Details} from '../../components/Details'
import {set, unset} from '../../patch/patch'
import {PatchEvent} from '../../patch/PatchEvent'
import {converters as CONVERTERS, type ValueConverter} from './converters'
import {UntypedValueInput} from './UntypedValueInput'

const styles = stylex.create({
  codeBlock: {
    minWidth: 0,
  },
  suffix: {
    display: 'flex',
    flexDirection: 'column',
    padding: primitives['--sanity-space-2'],
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
  currentType: {
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-2'],
    marginTop: primitives['--sanity-space-2'],
  },
})

interface Converter extends ValueConverter {
  from: string
  to: string
}

function getConverters(value: unknown, actualType: string, validTypes: string[]): Converter[] {
  if (!(actualType in CONVERTERS)) {
    return []
  }

  return Object.keys(CONVERTERS[actualType])
    .filter((targetType) => validTypes.includes(targetType))
    .map((targetType) => ({
      from: actualType,
      to: targetType,
      ...CONVERTERS[actualType][targetType],
    }))
    .filter((converter) => converter.test(value))
}

interface InvalidValueProps {
  actualType: string
  validTypes: string[]
  value?: unknown
  onChange: (event: PatchEvent) => void
}

export function InvalidValueInput(props: InvalidValueProps & RefAttributes<{focus: () => void}>) {
  const {ref, value, actualType, validTypes, onChange} = props

  useImperativeHandle(ref, () => ({
    // @todo
    focus: () => undefined,
  }))

  const handleClearClick = useCallback(() => {
    onChange(PatchEvent.from(unset()))
  }, [onChange])

  const handleConvertTo = useCallback(
    (converted: any) => {
      onChange(PatchEvent.from(set(converted)))
    },
    [onChange],
  )

  const converters = useMemo(
    () => getConverters(value, actualType, validTypes),
    [value, actualType, validTypes],
  )

  const {t} = useTranslation()

  if (isPlainObject(value) && !('_type' in (value as object))) {
    return (
      <UntypedValueInput
        value={value as Record<string, unknown>}
        validTypes={validTypes}
        onChange={onChange}
      />
    )
  }

  const suffix = (
    <div {...stylex.props(styles.suffix)}>
      <Button
        onClick={handleClearClick}
        tone="critical"
        text={t('inputs.invalid-value.reset-button.text')}
      />
    </div>
  )

  return (
    <Alert status="error" suffix={suffix} title={t('inputs.invalid-value.title')}>
      <Text
        as="p"
        type="supporting"
        color="inherit"
        display="block"
        hasCapsize
        xstyle={styles.muted}
      >
        {t('inputs.invalid-value.description')}
      </Text>

      <Details
        marginTop={4}
        open={isDev}
        title={t('inputs.invalid-value.details.title')}
        tone="critical"
      >
        <VStack gap={3}>
          {validTypes.length === 1 && (
            <Text
              as="p"
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.muted}
            >
              <Translate
                t={t}
                i18nKey="inputs.invalid-value.details.description"
                values={{
                  validType: validTypes[0],
                }}
              />
            </Text>
          )}

          {validTypes.length === 1 && (
            <Text
              as="p"
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.muted}
            >
              {t('inputs.invalid-value.details.possible-reason')}
            </Text>
          )}

          {validTypes.length !== 1 && (
            <Text
              as="p"
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.muted}
            >
              {t('inputs.invalid-value.details.multi-type-description')}
            </Text>
          )}

          {validTypes.length !== 1 && (
            <VStack as="ul" gap={2}>
              {validTypes.map((validType) => (
                <li key={validType}>
                  <Text type="body" color="inherit" display="block" hasCapsize>
                    <code>{validType}</code>
                  </Text>
                </li>
              ))}
            </VStack>
          )}

          <div {...stylex.props(styles.currentType)}>
            <Text type="label" color="inherit" display="block" hasCapsize>
              <Translate
                t={t}
                i18nKey="inputs.invalid-value.current-type"
                values={{
                  actualType: actualType,
                }}
              />
            </Text>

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

          {converters.length > 0 && (
            <VStack gap={1}>
              {converters.map((converter) => (
                <ConvertButton
                  key={`${converter.from}-${converter.to}`}
                  converter={converter}
                  onConvert={handleConvertTo}
                  value={value}
                />
              ))}
            </VStack>
          )}
        </VStack>
      </Details>
    </Alert>
  )
}

function ConvertButton({
  converter,
  onConvert,
  value,
}: {
  converter: Converter
  onConvert: (v: string | number | boolean | Record<string, unknown>) => void
  value: unknown
}) {
  const handleClick = useCallback(
    () => onConvert(converter.convert(value)),
    [converter, onConvert, value],
  )

  const {t} = useTranslation()

  return (
    <Button
      onClick={handleClick}
      text={t('inputs.invalid-value.convert-button.text', {targetType: converter.to})}
    />
  )
}
