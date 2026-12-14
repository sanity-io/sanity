import {type ChangeEvent, useCallback} from 'react'

import {type TextInputProps} from '../../../../../kit'
import {LazyTextInput} from '../LazyTextInput'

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
    <LazyTextInput
      data-testid="date-input"
      {...restProps}
      fontSize={1}
      onChange={handleChange}
      inputMode="numeric"
      padding={2}
      radius={2}
    />
  )
}
