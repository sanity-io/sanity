import {TextInput} from '@astryxdesign/core/TextInput'
import {useCallback, useState} from 'react'

import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../../../contexts/search/useSearchState'
import {type OperatorInputComponentProps} from '../../../../../definitions/operators/operatorTypes'

export function SearchFilterNumberInput({value, onChange}: OperatorInputComponentProps<number>) {
  const [uncontrolledValue, setUncontrolledValue] = useState(String(value ?? ''))
  const {
    state: {fullscreen},
  } = useSearchState()
  const {t} = useTranslation()

  const handleChange = useCallback(
    (nextValue: string) => {
      setUncontrolledValue(nextValue)
      const numValue = parseFloat(nextValue)
      onChange(Number.isFinite(numValue) ? numValue : null)
    },
    [onChange],
  )

  return (
    <TextInput
      inputMode="decimal"
      isLabelHidden
      label={t('search.filter-number-value-placeholder')}
      onChange={handleChange}
      placeholder={t('search.filter-number-value-placeholder')}
      size={fullscreen ? 'lg' : 'md'}
      value={uncontrolledValue}
    />
  )
}
