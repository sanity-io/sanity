import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineField, defineType} from 'sanity'

import {ARTICLE_TYPE, isInReview} from './articleType'
import {ReviewerInput} from './components/ReviewerInput'

/** The only document type that the demo capabilities change. */
export const article = defineType({
  name: ARTICLE_TYPE,
  title: 'WebMCP article',
  type: 'document',
  icon: DocumentTextIcon,
  initialValue: () => ({reviewStatus: 'notRequested', archived: false}),
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => [
        rule.required(),
        rule.custom((title) =>
          title?.includes('FORBIDDEN') ? 'The title cannot contain "FORBIDDEN"' : true,
        ),
      ],
    }),
    defineField({name: 'body', type: 'text'}),
    defineField({
      name: 'reviewStatus',
      type: 'string',
      description: 'Set by "Request review".',
      readOnly: true,
      options: {
        list: [
          {title: 'Not requested', value: 'notRequested'},
          {title: 'Requested', value: 'requested'},
        ],
      },
    }),
    // On this field only: agents leave a field with a custom input to a person
    defineField({name: 'reviewer', type: 'string', components: {input: ReviewerInput}}),
    defineField({name: 'reviewNote', type: 'text'}),
    defineField({
      name: 'legalNote',
      type: 'text',
      description: 'Needed to publish. Locked while a review is requested.',
      readOnly: ({document}) => isInReview(document),
    }),
    defineField({
      name: 'archived',
      type: 'boolean',
      description: 'Set by "Archive".',
      readOnly: true,
    }),
    defineField({name: 'archiveReason', type: 'string', readOnly: true}),
  ],
  preview: {
    select: {title: 'title', reviewer: 'reviewer', subtitle: 'reviewStatus'},
    prepare: ({title = 'Untitled', reviewer, subtitle}) => ({
      title: reviewer ? `${title} (${reviewer})` : title,
      subtitle,
    }),
  },
})
