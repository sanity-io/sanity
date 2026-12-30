import {Badge} from '@sanity/ui'
import {useState} from 'react'
import {defineField, defineType} from 'sanity'

const uiLabel = <Badge tone="critical">Blocked</Badge>

export function useDynamicTitleSchema() {
  const [minLen] = useState(8)

  return defineType({
    name: 'impureReactDoc',
    type: 'document',
    fields: [
      defineField({
        name: 'hookCapturedTitle',
        type: 'string',
        validation: (rule) => rule.required().min(minLen),
      }),
      defineField({
        name: 'jsxCapturedField',
        type: 'string',
        validation: (rule) =>
          rule.custom((val) => {
            if (!val) {
              return String(uiLabel)
            }
            return true
          }),
      }),
    ],
  })
}
