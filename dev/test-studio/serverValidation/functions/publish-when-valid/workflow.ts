import {SERVER_VALIDATED_TYPE_NAMES} from '../../schemaTypes'

/**
 * The publish guard and effects as a `@sanity/workflows` definition, written as plain data in the
 * shape `defineWorkflow` takes, so this demo needs no new dependency.
 *
 * The guard denies `publish` of the validated types unless its predicate is strictly `true`. It
 * never matches `create` or `update`, so drafts are never blocked. Guards are advisory until the
 * Content Lake enforces them, so the effects check the stamp themselves before they publish.
 */
export const publishWhenValidWorkflow = {
  name: 'publish-when-valid',
  title: 'Publish when the server validates the revision',
  initialStage: 'editing',
  stages: [
    {
      name: 'editing',
      guards: [
        {
          name: 'publish-requires-valid-stamp',
          match: {types: SERVER_VALIDATED_TYPE_NAMES, actions: ['publish']},
          predicate: 'guard.metadata.validatedRev == document._rev',
          metadata: {
            validatedRev: {type: 'effectsRead', effect: 'publishDocumentIfValid', path: 'rev'},
          },
        },
      ],
      activities: [
        {
          name: 'publish',
          actions: [
            {
              name: 'publish',
              effects: [
                {
                  name: 'publishDocumentIfValid',
                  bindings: {documentId: '$subject._id'},
                  outputs: [
                    {name: 'published', type: 'boolean'},
                    {name: 'rev', type: 'string'},
                    {name: 'reason', type: 'string'},
                  ],
                },
              ],
              status: 'done',
            },
          ],
        },
      ],
      transitions: [
        {name: 'published', to: 'published', when: "$effects['publishDocumentIfValid'].published"},
      ],
    },
    {name: 'published'},
  ],
} as const
