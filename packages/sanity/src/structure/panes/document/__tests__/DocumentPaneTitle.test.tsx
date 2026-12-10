import {type ObjectSchemaType} from '@sanity/types'
import {render, waitFor} from '@testing-library/react'
import {type ReactNode} from 'react'
import {defineField, defineType, type SanityDocument} from 'sanity'
import {DocumentPaneContext, StructureToolContext} from 'sanity/_singletons'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createMockSanityClient} from '../../../../../test/mocks/mockSanityClient'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useValuePreview} from '../../../../core/preview/useValuePreview'
import {createSchema} from '../../../../core/schema/createSchema'
import {structureUsEnglishLocaleBundle} from '../../../i18n'
import {type StructureToolContextValue} from '../../../types'
import {type DocumentPaneContextValue} from '../DocumentPaneContext'
import {DocumentPaneTitle} from '../DocumentPaneTitle'

vi.mock('../../../../core/preview/useValuePreview', () => ({useValuePreview: vi.fn()}))

const mockUseValuePreview = vi.mocked(useValuePreview)

const schemaType = createSchema({
  name: 'default',
  types: [
    defineType({
      name: 'author',
      title: 'Author',
      type: 'document',
      fields: [defineField({name: 'name', type: 'string'})],
    }),
  ],
}).get('author') as ObjectSchemaType

const structureTool = {
  structureContext: {title: 'My Structure Tool'},
} as StructureToolContextValue

function author(id: string, name: string): Partial<SanityDocument> {
  return {
    _id: id,
    _type: 'author',
    _createdAt: '2021-01-01T00:00:00Z',
    _updatedAt: '2021-01-01T00:00:00Z',
    name,
  }
}

function paneValue(
  overrides: Partial<Pick<DocumentPaneContextValue, 'displayed' | 'isDeleted' | 'ready'>>,
): DocumentPaneContextValue {
  return {
    displayed: author('author-1', 'Foo'),
    isDeleted: false,
    ready: true,
    schemaType,
    ...overrides,
  } as DocumentPaneContextValue
}

async function renderTitle(value: DocumentPaneContextValue) {
  const TestProvider = await createTestProvider({
    client: createMockSanityClient() as any,
    resources: [structureUsEnglishLocaleBundle],
  })
  function Wrapper({children}: {children: ReactNode}) {
    return (
      <TestProvider>
        <StructureToolContext.Provider value={structureTool}>
          {children}
        </StructureToolContext.Provider>
      </TestProvider>
    )
  }
  const result = render(
    <DocumentPaneContext.Provider value={value}>
      <DocumentPaneTitle />
    </DocumentPaneContext.Provider>,
    {wrapper: Wrapper},
  )
  return {
    rerender: (next: DocumentPaneContextValue) =>
      result.rerender(
        <DocumentPaneContext.Provider value={next}>
          <DocumentPaneTitle />
        </DocumentPaneContext.Provider>,
      ),
  }
}

describe('DocumentPaneTitle', () => {
  beforeEach(() => {
    document.title = 'Sanity Studio'
    mockUseValuePreview.mockReset()
    mockUseValuePreview.mockImplementation(({value}) => ({
      isLoading: false,
      value: {title: (value as {name?: string} | null)?.name},
    }))
  })

  it('sets the title from the displayed document and follows it when it changes', async () => {
    const {rerender} = await renderTitle(paneValue({}))
    await waitFor(() => expect(document.title).toBe('Foo | My Structure Tool'))

    rerender(paneValue({displayed: author('author-2', 'Bar')}))
    await waitFor(() => expect(document.title).toBe('Bar | My Structure Tool'))
  })

  it('names the schema type for a new document', async () => {
    await renderTitle(paneValue({displayed: {_id: 'author-1', _type: 'author'}}))
    await waitFor(() => expect(document.title).toBe('New Author | My Structure Tool'))
  })

  it('leaves only the structure title for a deleted document', async () => {
    await renderTitle(paneValue({isDeleted: true}))
    await waitFor(() => expect(document.title).toBe('My Structure Tool'))
  })

  it('keeps the previous title while the document is loading', async () => {
    const {rerender} = await renderTitle(paneValue({ready: false}))
    expect(document.title).toBe('Sanity Studio')

    rerender(paneValue({}))
    await waitFor(() => expect(document.title).toBe('Foo | My Structure Tool'))
  })

  it('keeps the previous title while the preview is loading', async () => {
    mockUseValuePreview.mockReturnValue({isLoading: true, value: undefined})
    await renderTitle(paneValue({}))
    expect(document.title).toBe('Sanity Studio')
  })
})
