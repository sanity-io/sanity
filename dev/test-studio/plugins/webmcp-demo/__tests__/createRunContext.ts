import {createClient} from '@sanity/client'
import {
  type CapabilityServices,
  type CapabilityTargetDocument,
  createSchema,
  type SanityDocument,
} from 'sanity'
import {vi} from 'vitest'

import {article} from '../article'
import {ARTICLE_TYPE} from '../articleType'

const PUBLISHED_ID = 'webmcp-poc-article'

export const createArticle = (
  fields: Record<string, unknown> = {},
  _id = `drafts.${PUBLISHED_ID}`,
): SanityDocument => ({
  _id,
  _type: ARTICLE_TYPE,
  _rev: 'revision-1',
  _createdAt: '2026-12-30T09:00:00Z',
  _updatedAt: '2026-12-30T09:00:00Z',
  ...fields,
})

export const createPublishedArticle = (fields?: Record<string, unknown>): SanityDocument =>
  createArticle(fields, PUBLISHED_ID)

export const createTarget = ({
  draft = null,
  published = null,
}: {
  draft?: SanityDocument | null
  published?: SanityDocument | null
} = {}) => {
  const current = draft ?? published
  return {
    id: PUBLISHED_ID,
    type: ARTICLE_TYPE,
    version: 'drafts',
    current,
    draft,
    published,
    revision: current?._rev ?? null,
    edit: vi.fn<CapabilityTargetDocument['edit']>(async () => ({revision: 'revision-2'})),
    publish: vi.fn<CapabilityTargetDocument['publish']>(async () => ({revision: 'revision-3'})),
  } satisfies CapabilityTargetDocument
}

/** Every query returns `queryResult`. */
export const createServices = (queryResult: string | null = null): CapabilityServices => {
  const client = createClient({
    projectId: 'project',
    dataset: 'dataset',
    apiVersion: '2025-02-19',
    useCdn: false,
  })
  vi.spyOn(client, 'fetch').mockResolvedValue(queryResult as never)

  return {
    getClient: () => client,
    getDocument: () => Promise.reject(new Error('Not needed by the demo')),
    schema: createSchema({name: 'default', types: [article]}),
    currentUser: null,
    signal: new AbortController().signal,
  }
}
