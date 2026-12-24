import {BugIcon} from '@sanity/icons/Bug'
import {defineField, defineType} from 'sanity'

import {isTaken} from './duplicates'

/**
 * The type of the 1,000 documents in the "Very very long release (1000)" of the test studio's
 * dataset, with rules. The uniqueness check makes one query per document, which is what makes
 * validating a large release in the browser slow.
 */
export const releaseSpecies = defineType({
  name: 'species',
  title: 'Species',
  type: 'document',
  icon: BugIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Common name',
      type: 'string',
      validation: (rule) => [
        rule.required().max(80),
        rule.custom(async (value, context) => {
          if (typeof value !== 'string') return true
          const taken = await isTaken({
            client: context.getClient({apiVersion: '2025-02-19'}),
            query: `count(*[
              _type == "species" && name == $value &&
              !(_id in [$publishedId, "drafts." + $publishedId]) &&
              !(_id in path("versions.**"))
            ])`,
            value,
            documentId: context.document?._id,
            signal: context.signal,
          })
          return taken ? 'Another species already has this name' : true
        }),
      ],
    }),
    defineField({
      name: 'genus',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'species',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      type: 'text',
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: 'image',
      type: 'image',
    }),
  ],
  preview: {
    select: {title: 'name', genus: 'genus', species: 'species'},
    prepare: ({title, genus, species}) => ({title, subtitle: `${genus} ${species}`}),
  },
})
