import {HStack} from '@astryxdesign/core/HStack'
import {Selector} from '@astryxdesign/core/Selector'
import {TextInput} from '@astryxdesign/core/TextInput'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useRef, useState} from 'react'

import {type StudioLocaleResourceKeys} from '../../../../../../../../../i18n/bundles/studio'
import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../../../contexts/search/useSearchState'
import {type OperatorDateLastValue} from '../../../../../definitions/operators/dateOperators'
import {type OperatorInputComponentProps} from '../../../../../definitions/operators/operatorTypes'

type UnitChoice = {
  unit: OperatorDateLastValue['unit']
  key: StudioLocaleResourceKeys
}

const styles = stylex.create({
  field: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
})

const UNIT_CHOICES: UnitChoice[] = [
  {unit: 'day', key: 'search.filter-date-unit_days'},
  {unit: 'month', key: 'search.filter-date-unit_months'},
  {unit: 'year', key: 'search.filter-date-unit_years'},
]

export function SearchFilterDateLastInput({
  onChange,
  value,
}: OperatorInputComponentProps<OperatorDateLastValue>) {
  const [uncontrolledValue, setUncontrolledValue] = useState(String(value?.unitValue || ''))
  const dateUnit = useRef<OperatorDateLastValue['unit']>('day')
  const dateValue = useRef<OperatorDateLastValue['unitValue']>(value?.unitValue || null)
  const {t} = useTranslation()

  const {
    state: {fullscreen},
  } = useSearchState()

  const handleChange = useCallback(() => {
    onChange({
      unit: dateUnit?.current,
      unitValue: dateValue?.current,
    })
  }, [onChange])

  const handleUnitChange = useCallback(
    (nextUnit: string | null) => {
      dateUnit.current = (nextUnit ?? 'day') as OperatorDateLastValue['unit']
      handleChange()
    },
    [handleChange],
  )

  const handleValueChange = useCallback(
    (nextValue: string) => {
      setUncontrolledValue(nextValue)
      const numValue = parseFloat(nextValue)
      dateValue.current = Number.isFinite(numValue) ? numValue : null
      handleChange()
    },
    [handleChange],
  )

  const unitOptions = useMemo(
    () => UNIT_CHOICES.map((choice) => ({value: choice.unit, label: t(choice.key)})),
    [t],
  )

  return (
    <HStack gap={2}>
      <div {...stylex.props(styles.field)}>
        <TextInput
          inputMode="numeric"
          isLabelHidden
          label={t('search.filter-date-value-aria-label')}
          onChange={handleValueChange}
          size={fullscreen ? 'lg' : 'md'}
          value={uncontrolledValue}
        />
      </div>
      <div {...stylex.props(styles.field)}>
        <Selector
          isLabelHidden
          label={t('search.filter-date-unit-aria-label')}
          onChange={handleUnitChange}
          options={unitOptions}
          size={fullscreen ? 'lg' : 'md'}
          value={value?.unit ?? 'day'}
        />
      </div>
    </HStack>
  )
}
