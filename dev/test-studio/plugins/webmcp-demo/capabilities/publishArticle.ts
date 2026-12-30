import {CapabilityError, defineCapability} from 'sanity'

import {ARTICLE_TYPE} from '../articleType'

/** Adds the team's own rules to publishing. */
export const publishArticle = defineCapability({
  name: 'publish_article',
  title: 'Publish with legal check',
  description:
    'Publishes the draft of an article. It needs a legal note, and a title that no other published article has.',
  target: 'document',
  documentTypes: [ARTICLE_TYPE],
  effect: 'consequential',
  check: ({document: {version, draft}}) => {
    if (version !== 'drafts' || !draft) {
      return {available: false, code: 'NO_DRAFT', message: 'There is no draft to publish.'}
    }
    return draft.legalNote
      ? {available: true}
      : {available: false, code: 'LEGAL_NOTE_MISSING', message: 'Add a legal note first.'}
  },
  run: async ({document}, {getClient, signal}) => {
    // Not in `check`, which has to be synchronous
    const duplicateId = await getClient({apiVersion: '2025-02-19'}).fetch<string | null>(
      `*[_type == $type && title == $title && _id != $id][0]._id`,
      {type: ARTICLE_TYPE, title: document.draft?.title ?? null, id: document.id},
      {perspective: 'published', signal},
    )
    if (duplicateId) {
      throw new CapabilityError(
        'DUPLICATE_TITLE',
        `The published article "${duplicateId}" has the same title. Change one of them first.`,
      )
    }
    return document.publish()
  },
})
