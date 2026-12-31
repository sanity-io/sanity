import {type SanityClient} from '@sanity/client'

interface DuplicateSearch {
  client: SanityClient
  /** Counts the documents that have `$value` and are not `$publishedId` or its draft. */
  query: string
  value: string
  documentId: string | undefined
  signal: AbortSignal | undefined
}

function getPublishedId(id: string) {
  return id.replace(/^drafts\./, '').replace(/^versions\.[^.]+\./, '')
}

/** Whether a document other than the versions of this one already uses the value. */
export async function isTaken({client, query, value, documentId = '', signal}: DuplicateSearch) {
  const duplicates = await client.fetch<number>(
    query,
    {value, publishedId: getPublishedId(documentId)},
    {signal},
  )
  return duplicates > 0
}
