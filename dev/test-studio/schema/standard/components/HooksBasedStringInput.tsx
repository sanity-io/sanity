import {useState, type RefAttributes} from 'react'
import {set, type StringInputProps} from 'sanity'
import {HStack, Text} from '@sanity/ui'

export function HooksBasedStringInput(props: StringInputProps & RefAttributes<any>) {
  const {ref, value, schemaType, onChange} = props
  const [isEditing, setIsEditing] = useState(false)

  return (
    <HStack>
      {isEditing ? (
        <input
          type="text"
          ref={ref}
          // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
          placeholder={schemaType.placeholder}
          onChange={(event) => onChange(set(event.target.value))}
          value={value}
        />
      ) : (
        <Text as="span" trim={true}>
          {value}
        </Text>
      )}
      <button type="button" onClick={() => setIsEditing(!isEditing)}>
        {isEditing ? 'Stop editing' : 'Start editing'}
      </button>
    </HStack>
  )
}
