import {Card, Text} from '@sanity/ui'
import {type StringInputProps} from 'sanity'

// Module-scope DOM side effect that crashes in plain Node / Worker
const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches
const styleTag = document.createElement('style')
styleTag.dataset.uiProbe = prefersDarkMode ? 'dark' : 'light'

export function DomSideEffectInput(props: StringInputProps) {
  return (
    <Card padding={2}>
      <Text size={1}>
        DOM Side Effect Input ({styleTag.dataset.uiProbe}): {props.value}
      </Text>
    </Card>
  )
}
