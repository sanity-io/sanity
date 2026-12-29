import {randomUUID} from 'node:crypto'

import {createClient, type SanityClient, type SanityDocument} from '@sanity/client'

import {DATASET, ID_PREFIX, PROJECT_ID, readToken} from './config'

/** Older leftovers belong to a run that was killed. Newer ones may belong to a run in progress. */
const STALE_AFTER_MS = 60 * 60 * 1000

export interface Fixture {
  documentId: string
  initialName: string
  create: () => Promise<void>
  /** Reads straight from the dataset, not through the Studio. */
  readDraft: () => Promise<SanityDocument | undefined>
  readPublished: () => Promise<SanityDocument | undefined>
  remove: () => Promise<void>
}

const createDatasetClient = (): SanityClient =>
  createClient({
    projectId: PROJECT_ID,
    dataset: DATASET,
    token: readToken(),
    apiVersion: '2025-02-19',
    useCdn: false,
    perspective: 'raw',
  })

const isOwned = (id: string): boolean => id.replace(/^drafts\./, '').startsWith(ID_PREFIX)

const deleteDocuments = async (client: SanityClient, ids: string[]): Promise<void> => {
  if (!ids.every(isOwned)) {
    throw new Error(`Refusing to delete documents without the "${ID_PREFIX}" prefix`)
  }
  const transaction = ids.reduce((current, id) => current.delete(id), client.transaction())
  await transaction.commit({visibility: 'sync'})
}

export const removeStaleFixtures = async (): Promise<number> => {
  const client = createDatasetClient()
  const ids = await client.fetch<string[]>(
    '*[(string::startsWith(_id, $prefix) || string::startsWith(_id, "drafts." + $prefix)) && _updatedAt < $before]._id',
    {prefix: ID_PREFIX, before: new Date(Date.now() - STALE_AFTER_MS).toISOString()},
  )
  if (ids.length > 0) {
    await deleteDocuments(client, ids)
  }
  return ids.length
}

/** Writes nothing until `create` is called, so that `remove` can be scheduled first. */
export const defineFixture = (): Fixture => {
  const client = createDatasetClient()
  const documentId = `${ID_PREFIX}${randomUUID()}`
  const draftId = `drafts.${documentId}`
  const initialName = 'WebMCP before'

  const remove = async () => {
    await deleteDocuments(client, [documentId, draftId])
    const remaining = await client.fetch<number>('count(*[_id in $ids])', {
      ids: [documentId, draftId],
    })
    if (remaining > 0) {
      throw new Error(`${remaining} fixture document(s) for ${documentId} were not deleted`)
    }
  }

  return {
    documentId,
    initialName,
    create: async () => {
      await client.create({_id: draftId, _type: 'author', name: initialName})
    },
    readDraft: () => client.getDocument(draftId),
    readPublished: () => client.getDocument(documentId),
    remove,
  }
}
