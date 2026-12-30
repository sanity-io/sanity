import {defineCapability, defineField, requiredField} from 'sanity'

import {ARTICLE_TYPE} from '../articleType'

/** For agents only: a capability for the whole Studio has no button. */
export const findMissingLegalNotes = defineCapability({
  name: 'find_missing_legal_notes',
  title: 'Find missing legal notes',
  description: 'Lists published articles that have no legal note, most recently changed first.',
  target: 'studio',
  effect: 'none',
  input: [
    requiredField(
      defineField({
        name: 'limit',
        type: 'number',
        initialValue: 10,
        validation: (rule) => rule.integer().min(1).max(50),
      }),
    ),
  ],
  run: ({input: {limit}}, {getClient, signal}) =>
    getClient({apiVersion: '2025-02-19'}).fetch<{_id: string; title: string | null}[]>(
      `*[_type == $type && coalesce(legalNote, "") == ""] | order(_updatedAt desc)[0...$limit]{_id, title}`,
      {type: ARTICLE_TYPE, limit},
      {perspective: 'published', signal},
    ),
})
