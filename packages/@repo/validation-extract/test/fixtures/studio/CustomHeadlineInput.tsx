import {EditIcon} from '@sanity/icons/Edit'
import {Box, Card, Stack, Text, TextInput} from '@sanity/ui'
import {set, type StringInputProps, unset} from 'sanity'

const CUSTOM_HEADLINE_MARKER = 'CUSTOM_HEADLINE_INPUT_UI_MARKER'

export function CustomHeadlineInput(props: StringInputProps) {
  const {onChange, value = '', elementProps} = props
  const length = value.length

  return (
    <Card
      padding={2}
      border
      radius={2}
      className="custom-headline-input"
      data-ui={CUSTOM_HEADLINE_MARKER}
    >
      <Stack gap={2}>
        <Box>
          <Text size={1} muted>
            <EditIcon /> Headline ({length}/80)
          </Text>
        </Box>
        <TextInput
          {...elementProps}
          value={value}
          onChange={(event) => {
            const next = event.currentTarget.value
            onChange(next ? set(next) : unset())
          }}
        />
      </Stack>
    </Card>
  )
}
