import {isValidationError} from '@sanity/types'
import {useCallback, useState, type RefAttributes} from 'react'
import {type ObjectInputProps, type ObjectSchemaType, set, unset} from 'sanity'
import {Select, Text, VStack} from '@sanity/ui'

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

export function CustomObjectSelectInput(
  props: CustomObjectSelectInputProps & RefAttributes<HTMLSelectElement>,
) {
  const {ref: forwardedRef, value, schemaType, onChange, readOnly, validation} = props

  const items = (schemaType.options && schemaType.options.list) || EMPTY_ARRAY
  const errors = validation.filter(isValidationError)
  const [inputId] = useState(() => getObjectSelectInputIdx())

  const handleChange = useCallback(
    (evt: any) => {
      onChange(
        evt.target.value ? set(items.find((item) => item.value === evt.target.value)) : unset(),
      )
    },
    [onChange, items],
  )

  return (
    <VStack gap={2}>
      <Select
        onChange={handleChange}
        id={inputId}
        ref={forwardedRef}
        disabled={readOnly}
        hasError={errors.length > 0}
        value={value?.value || ''}
      >
        {[{title: '', value: undefined}, ...items].map((item) => (
          <option key={item.value} value={item.value}>
            {item.title}
          </option>
        ))}
      </Select>
      {errors[0] && (
        <Text size={1} as="div" trim={true} tone="critical">
          {errors[0].message}
        </Text>
      )}
    </VStack>
  )
}
