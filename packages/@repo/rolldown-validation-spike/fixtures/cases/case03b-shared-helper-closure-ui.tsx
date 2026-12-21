import {defineField, defineType} from 'sanity'

import {createSkuPreset} from './case03-mixed-helper'

const preset = createSkuPreset()

export const case03bSchema = defineType({
  name: 'case03bDoc',
  type: 'document',
  fields: [
    defineField({
      name: 'sku',
      type: 'string',
      icon: preset.icon,
      validation: preset.validation,
    }),
  ],
})

export default case03bSchema
