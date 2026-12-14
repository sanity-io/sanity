import {Flex, Box} from '@sanity/ui'
import {type ChangeEvent, useCallback, useState} from 'react'

import {TextInput} from '../../../../../../../../../../ui-components/textInput/TextInput'
import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {useSearchState} from '../../../../../contexts/search/useSearchState'
import {type OperatorNumberRangeValue} from '../../../../../definitions/operators/common'
import {type OperatorInputComponentProps} from '../../../../../definitions/operators/operatorTypes'

export function SearchFilterNumberRangeInput({
  onChange,
  value,
}: OperatorInputComponentProps<OperatorNumberRangeValue>) {
  const [to, setTo] = useState(value?.to ?? '')
  const [from, setFrom] = useState(value?.from ?? '')

  const {
    state: {fullscreen},
  } = useSearchState()
  const {t} = useTranslation()

  const handleToChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setTo(event.currentTarget.value)
      const numValue = parseFloat(event.currentTarget.value)
      onChange({
        to: Number.isFinite(numValue) ? numValue : null,
        from: value?.from ?? null,
      })
    },
    [value?.from, onChange],
  )
  const handleFromChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setFrom(event.currentTarget.value)
      const numValue = parseFloat(event.currentTarget.value)
      onChange({
        to: value?.to ?? null,
        from: Number.isFinite(numValue) ? numValue : null,
      })
    },
    [value?.to, onChange],
  )

  return (
    <Flex gap={2}>
      <Box flexBasis="0%" flexGrow={1}>
        <TextInput
          density={fullscreen ? 'loose' : undefined}
          onChange={handleFromChange}
          placeholder={t('search.filter-number-min-value-placeholder')}
          step="any"
          type="number"
          value={from}
        />
      </Box>
      <Box flexBasis="0%" flexGrow={1}>
        <TextInput
          density={fullscreen ? 'loose' : undefined}
          onChange={handleToChange}
          placeholder={t('search.filter-number-max-value-placeholder')}
          step="any"
          type="number"
          value={to}
        />
      </Box>
    </Flex>
  )
}
