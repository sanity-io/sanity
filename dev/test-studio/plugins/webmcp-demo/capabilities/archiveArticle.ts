import {ArchiveIcon} from '@sanity/icons/Archive'
import {defineCapability, defineField} from 'sanity'

import {ARTICLE_TYPE} from '../articleType'

/** Stricter for agents: they have to give a reason, and people do not. */
export const archiveArticle = defineCapability({
  name: 'archive_article',
  title: 'Archive',
  description:
    'Marks an article as archived. The published article changes only once it is published again.',
  target: 'document',
  documentTypes: [ARTICLE_TYPE],
  effect: 'consequential',
  input: [
    defineField({
      name: 'reason',
      type: 'string',
      description: 'Why it is archived. Agents must give a reason.',
    }),
  ],
  check: ({document: {current}}) => {
    if (!current) {
      return {available: false, code: 'NOT_FOUND', message: 'There is no article to archive yet.'}
    }
    return current.archived
      ? {available: false, code: 'ALREADY_ARCHIVED', message: 'The article is already archived.'}
      : {available: true}
  },
  run: async ({input: {reason}, document}) => {
    const {revision} = await document.edit(
      [
        {set: {archived: true}},
        reason ? {set: {archiveReason: reason}} : {unset: ['archiveReason']},
      ],
      {ignoreReadOnly: true},
    )
    return {archived: true, revision}
  },
  surfaces: {
    documentAction: {tone: 'critical', icon: ArchiveIcon},
    agent: {
      check: ({input: {reason}}) =>
        reason?.trim()
          ? {available: true}
          : {
              available: false,
              code: 'REASON_REQUIRED',
              message: 'Say why the article should be archived, in "reason".',
            },
    },
  },
})
