import {ClientError, type ClientPerspective, type SanityClient} from '@sanity/client'
import {renderHook} from '@testing-library/react'
import {defineConfig, defineField, defineType} from 'sanity'
import {vi} from 'vitest'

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

/** The list caches its last result per query, so each render lists under params of its own. */
export async function renderDocumentList(
  client: SanityClient,
  options: {filter?: string; perspective?: ClientPerspective; fakeTimers?: boolean} = {},
) {
  const wrapper = await createTestProvider({
    client,
    config: defineConfig({projectId: 'test', dataset: 'test', schema: {types: schemaTypes}}),
  })
  if (options.fakeTimers) {
    vi.useFakeTimers()
  }
  const params = {listKey: crypto.randomUUID()}
  const perspective = options.perspective ?? ['drafts']
  const initialProps: {searchQuery: string | null} = {searchQuery: null}

  return renderHook(
    ({searchQuery}) =>
      useDocumentList({
        client,
        filter: options.filter ?? '_type == "book"',
        params,
        perspective,
        searchQuery,
      }),
    {wrapper, initialProps},
  )
}
