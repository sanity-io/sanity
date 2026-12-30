import '../styles/article.css'

import {SparklesIcon} from '@sanity/icons/Sparkles'
import {Badge, Stack, Text, TextInput} from '@sanity/ui'
import {type ComponentType, useState} from 'react'
import {type StringInputProps} from 'sanity'

export const ArticleTitleInput: ComponentType<StringInputProps> = function ArticleTitleInput(
  props,
) {
  const [focused, setFocused] = useState(false)
  const charCount = typeof props.value === 'string' ? props.value.length : 0

  return (
    <Stack className="editorial-title-wrapper" gap={2}>
      <Badge className="editorial-badge-pill" tone={focused ? 'primary' : 'default'}>
        <SparklesIcon /> Editorial Headline ({charCount} chars)
      </Badge>
      <TextInput
        {...props.elementProps}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <Text muted size={1}>
        Avoid prohibited placeholder tokens.
      </Text>
    </Stack>
  )
}
