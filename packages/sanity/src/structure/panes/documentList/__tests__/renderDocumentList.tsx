import {ClientError, type ClientPerspective, type SanityClient} from '@sanity/client'
import {renderHook} from '@testing-library/react'
import {defineConfig, defineField, defineType, type SearchStrategy} from 'sanity'
import {expect, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentList} from '../useDocumentList'

const schemaTypes = [
  defineType({
    name: 'book',
    type: 'document',
    fields: [defineField({name: 'title', type: 'string'})],
  }),
]

export function clientError(statusCode: number): ClientError {
  return new ClientError({
    statusCode,
    headers: {},
    body: {},
    url: 'https://test.api.sanity.io',
    method: 'GET',
  })
}

export interface DocumentListProps {
  searchQuery: string | null
}

/**
 * Renders `useDocumentList` in a Studio with a `book` type. Every test lists under params of its
 * own, because the list caches its last result per query for the lifetime of the module.
 */
export async function renderDocumentList(
  client: SanityClient,
  options: {
    filter?: string
    perspective?: ClientPerspective
    searchQuery?: string | null
    searchStrategy?: SearchStrategy
    fakeTimers?: boolean
  } = {},
) {
  const wrapper = await createTestProvider({
    client,
    config: defineConfig({
      projectId: 'test',
      dataset: 'test',
      schema: {types: schemaTypes},
      search: options.searchStrategy ? {strategy: options.searchStrategy} : undefined,
    }),
  })
  if (options.fakeTimers) {
    vi.useFakeTimers()
  }
  const params = {testCase: expect.getState().currentTestName}
  const perspective = options.perspective ?? ['drafts']

  return renderHook(
    (props: DocumentListProps) =>
      useDocumentList({
        client,
        filter: options.filter ?? '_type == "book"',
        params,
        perspective,
        searchQuery: props.searchQuery,
      }),
    {wrapper, initialProps: {searchQuery: options.searchQuery ?? null}},
  )
}
