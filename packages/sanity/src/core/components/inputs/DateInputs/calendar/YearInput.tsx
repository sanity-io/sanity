import {type ChangeEvent, useCallback} from 'react'

import {type TextInputProps} from '../../../../../ui-components/textInput/TextInput'
import {LazyTextInput} from '../LazyTextInput'
import {yearInput} from './YearInput.css'

export const YearInput = (
  props: {onChange: (year: number) => void} & Omit<TextInputProps, 'onChange'>,
) => {
  const {onChange, ...restProps} = props

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const numericValue = parseInt(event.currentTarget.value, 10)
      if (!isNaN(numericValue)) {
        onChange(numericValue)
      }
    },
    [onChange],
  )

  return (
    <span className={yearInput}>
      <LazyTextInput
        data-testid="date-input"
        {...restProps}
        onChange={handleChange}
        inputMode="numeric"
        padding={2}
      />
    </span>
  )
}
