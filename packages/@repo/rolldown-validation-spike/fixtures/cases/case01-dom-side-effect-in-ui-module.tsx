import {defineField, defineType} from 'sanity'

import {DomSideEffectInput} from './case01-ui-dom-side-effect-mod'

export const case01Schema = defineType({
  name: 'case01Doc',
  type: 'document',
  fields: [
    defineField({
      name: 'headline',
      type: 'string',
      components: {
        input: DomSideEffectInput,
      },
      validation: (Rule) => Rule.required().min(3),
    }),
  ],
})

export default case01Schema
