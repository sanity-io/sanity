import {defineCapability, defineField, isPublishedId, requiredField} from 'sanity'

import {ARTICLE_TYPE} from '../articleType'

/** One definition for the document action, `ReviewButton` and the agent tool. */
export const requestReview = defineCapability({
  name: 'request_review',
  title: 'Request review',
  description: 'Assigns a reviewer to an unpublished article and locks its legal note.',
  target: 'document',
  documentTypes: [ARTICLE_TYPE],
  effect: 'modifies',
  input: [
    requiredField(defineField({name: 'reviewer', type: 'string'})),
    defineField({name: 'note', type: 'text', description: 'What the reviewer should look at'}),
  ],
  check: ({document: {current}}) =>
    current && !isPublishedId(current._id)
      ? {available: true}
      : {
          available: false,
          code: 'NO_DRAFT',
          message: 'There are no unpublished changes to review.',
        },
  run: async ({input: {reviewer, note}, document}) => {
    const {revision} = await document.edit(
      [
        {set: {reviewStatus: 'requested', reviewer}},
        // A note from an earlier request must not stay behind
        note ? {set: {reviewNote: note}} : {unset: ['reviewNote']},
      ],
      {ignoreReadOnly: true},
    )
    return {reviewStatus: 'requested', reviewer, revision}
  },
})
