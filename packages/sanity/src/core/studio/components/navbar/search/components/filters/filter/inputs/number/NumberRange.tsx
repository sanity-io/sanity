import {HStack} from '@astryxdesign/core/HStack'
import {TextInput} from '@astryxdesign/core/TextInput'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../../../contexts/search/useSearchState'
import {type OperatorNumberRangeValue} from '../../../../../definitions/operators/common'
import {type OperatorInputComponentProps} from '../../../../../definitions/operators/operatorTypes'

const styles = stylex.create({
  field: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
})

export function SearchFilterNumberRangeInput({
  onChange,
  value,
}: OperatorInputComponentProps<OperatorNumberRangeValue>) {
  const [to, setTo] = useState(String(value?.to ?? ''))
  const [from, setFrom] = useState(String(value?.from ?? ''))
  const {
    state: {fullscreen},
  } = useSearchState()
  const {t} = useTranslation()

  const handleToChange = useCallback(
    (nextValue: string) => {
      setTo(nextValue)
      const numValue = parseFloat(nextValue)
      onChange({
        to: Number.isFinite(numValue) ? numValue : null,
        from: value?.from ?? null,
      })
    },
    [value?.from, onChange],
  )

  const handleFromChange = useCallback(
    (nextValue: string) => {
      setFrom(nextValue)
      const numValue = parseFloat(nextValue)
      onChange({
        to: value?.to ?? null,
        from: Number.isFinite(numValue) ? numValue : null,
      })
    },
    [value?.to, onChange],
  )

  return (
    <HStack gap={2}>
      <div {...stylex.props(styles.field)}>
        <TextInput
          inputMode="decimal"
          isLabelHidden
          label={t('search.filter-number-min-value-placeholder')}
          onChange={handleFromChange}
          placeholder={t('search.filter-number-min-value-placeholder')}
          size={fullscreen ? 'lg' : 'md'}
          value={from}
        />
      </div>
      <div {...stylex.props(styles.field)}>
        <TextInput
          inputMode="decimal"
          isLabelHidden
          label={t('search.filter-number-max-value-placeholder')}
          onChange={handleToChange}
          placeholder={t('search.filter-number-max-value-placeholder')}
          size={fullscreen ? 'lg' : 'md'}
          value={to}
        />
      </div>
    </HStack>
  )
}
