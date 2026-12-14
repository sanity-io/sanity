import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {TrashIcon} from '@sanity/icons/Trash'
import * as stylex from '@stylexjs/stylex'
import {useId} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {type NormalizedVariantConditionMap} from '../../util/normalizeVariantConditions'
import {ConditionMenuButton} from './ConditionMenuButton'
import {getConditionMappedRowOptions} from './getConditionMappedRowOptions'

const styles = stylex.create({
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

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
    <VStack gap={2}>
      <HStack align="center" gap={2}>
        <div {...stylex.props(styles.grow)}>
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
        </div>
        <Text as="div" color="secondary" hasCapsize type="supporting">
          {t('dialog.create.conditions.is')}
        </Text>
        <div {...stylex.props(styles.grow)}>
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
        </div>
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
      </HStack>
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
    </VStack>
  )
}
