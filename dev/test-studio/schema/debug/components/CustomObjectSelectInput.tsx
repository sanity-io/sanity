import {Selector} from '@astryxdesign/core/Selector'
import {isValidationError} from '@sanity/types'
import {useCallback, useState} from 'react'
import {type ObjectInputProps, type ObjectSchemaType, set, unset} from 'sanity'

type Value = {title: string; value: string}

interface CustomSchemaType extends Omit<ObjectSchemaType, 'options'> {
  options?: {list?: Value[]}
}

type CustomObjectSelectInputProps = ObjectInputProps<Value, CustomSchemaType>

const EMPTY_ARRAY: Value[] = []

let objectSelectInputIdx = 0
function getObjectSelectInputIdx() {
  return String(++objectSelectInputIdx)
}

export function CustomObjectSelectInput(props: CustomObjectSelectInputProps) {
  const {value, schemaType, onChange, readOnly, validation} = props

  const items = (schemaType.options && schemaType.options.list) || EMPTY_ARRAY
  const errors = validation.filter(isValidationError)
  const [inputId] = useState(() => getObjectSelectInputIdx())

  const handleChange = useCallback(
    (nextValue: string | null) => {
      onChange(nextValue ? set(items.find((item) => item.value === nextValue)) : unset())
    },
    [onChange, items],
  )

  return (
    <Selector
      label="Custom object select"
      isLabelHidden
      onChange={handleChange}
      id={inputId}
      isReadOnly={readOnly}
      value={value?.value || ''}
      options={[
        {value: '', label: ''},
        ...items.map((item) => ({value: item.value, label: item.title})),
      ]}
      placeholder=""
      status={errors[0] ? {type: 'error', message: errors[0].message} : undefined}
    />
  )
}
