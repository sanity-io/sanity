/**
 * A model that breaks the rules on purpose, so the tests can show that the bundle audit catches it.
 * Importing it throws: it is only ever bundled, never run.
 */
import {defineField, defineType} from '@sanity/types'

import {defineModel} from '../src/model'
import {HeadlineInput} from './components/HeadlineInput'

const origin = window.location.origin

export const model = defineModel({
  name: 'impure',
  types: [
    // @ts-expect-error `components` and `initialValue` are form-only
    defineType({
      name: 'post',
      type: 'document',
      fields: [
        defineField({
          name: 'url',
          type: 'url',
          components: {input: HeadlineInput},
          initialValue: origin,
        }),
      ],
    }),
  ],
})
