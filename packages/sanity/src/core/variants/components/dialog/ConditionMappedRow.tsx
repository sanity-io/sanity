import {TrashIcon} from '@sanity/icons/Trash'
import {Stack} from '@sanity/ui'
import {useId} from 'react'
import {Flex, Box, Text} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {type NormalizedVariantConditionMap} from '../../util/normalizeVariantConditions'
import {ConditionMenuButton} from './ConditionMenuButton'
import {getConditionMappedRowOptions} from './getConditionMappedRowOptions'

interface ConditionMappedRowProps {
  definitions: readonly NormalizedVariantConditionMap[]
  disableRemove: boolean
  keyError?: string | null
  loading?: boolean
  onRemove: () => void
  onSelectKey: (key: string) => void
  onSelectValue: (value: string) => void
  /** 1-based position of the row, used to name its remove button. */
  position: number
  /**
   * PROTOTYPE: read the row as a sentence, "Audience is members", with the word "is" between the
   * key and the value, the way the detail page reads the condition.
   */
  sentence?: boolean
  selectedKey: string
  selectedValue: string
  usedKeys: ReadonlySet<string>
  valueError?: string | null
}

export function ConditionMappedRow(props: ConditionMappedRowProps): React.JSX.Element {
  const {
    definitions,
    disableRemove,
    keyError,
    loading = false,
    onRemove,
    onSelectKey,
    onSelectValue,
    position,
    sentence = false,
    selectedKey,
    selectedValue,
    usedKeys,
    valueError,
  } = props
  const {t} = useTranslation(variantsLocaleNamespace)
  const errorId = useId()
  const {definition, keyOptions, selectedKeyOption, selectedValueOption, valueOptions} =
    getConditionMappedRowOptions({
      definitions,
      selectedKey,
      selectedValue,
      usedKeys,
    })

  const mappedError = keyError || valueError

  return (
    <Stack gap={2}>
      <Flex alignItems="center" gap={2}>
        <Box flexBasis="0%" flexGrow={1}>
          <ConditionMenuButton
            describedBy={keyError ? errorId : undefined}
            invalid={Boolean(keyError)}
            label={t('dialog.create.condition-key.label')}
            loading={loading}
            onSelect={onSelectKey}
            options={keyOptions}
            placeholder={
              loading
                ? t('dialog.create.conditions.loading')
                : t('dialog.create.conditions.choose-key')
            }
            selected={selectedKeyOption}
            testId="variant-form-condition-key"
          />
        </Box>
        {sentence && (
          <Text muted size={1} as="div" trim={true}>
            {t('dialog.create.conditions.is')}
          </Text>
        )}
        <Box flexBasis="0%" flexGrow={1}>
          <ConditionMenuButton
            describedBy={!keyError && valueError ? errorId : undefined}
            disabled={!definition}
            invalid={Boolean(valueError)}
            label={t('dialog.create.condition-value.label')}
            onSelect={onSelectValue}
            options={valueOptions}
            placeholder={t('dialog.create.conditions.choose-value')}
            selected={selectedValueOption}
            testId="variant-form-condition-value"
          />
        </Box>
        <Button
          aria-label={t('dialog.create.remove-condition.aria-label', {position})}
          disabled={disableRemove}
          icon={TrashIcon}
          mode="bleed"
          onClick={onRemove}
          tone="critical"
          tooltipProps={{content: t('dialog.create.remove-condition')}}
          type="button"
        />
      </Flex>
      {mappedError ? (
        <TextWithTone
          data-testid="variant-form-condition-mismatch"
          id={errorId}
          size={1}
          tone="critical"
        >
          {mappedError}
        </TextWithTone>
      ) : null}
    </Stack>
  )
}
