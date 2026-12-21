import {defineField, defineType} from 'sanity'

import {SkuBadge, validateSkuCode} from './case03-mixed-helper'

function SkuInputWrapper() {
  return <SkuBadge label="SKU" />
}

export const case03aSchema = defineType({
  name: 'case03aDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'sku',
      type: 'string',
      components: {input: SkuInputWrapper},
      validation: (Rule) =>
        Rule.required().custom((val) =>
          typeof val === 'string' ? validateSkuCode(val) : 'Invalid SKU',
        ),
    }),
  ],
})

export default case03aSchema
