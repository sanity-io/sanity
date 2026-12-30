import {type ObjectSchemaType} from '@sanity/types'
import {render, waitFor} from '@testing-library/react'
import {type ReactNode} from 'react'
import {defineField, defineType, type SanityDocument} from 'sanity'
import {DocumentPaneContext, StructureToolContext} from 'sanity/_singletons'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createMockSanityClient} from '../../../../test/mocks/mockSanityClient'
import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {useValuePreview} from '../../../core/preview/useValuePreview'
import {createSchema} from '../../../core/schema/createSchema'
import {structureUsEnglishLocaleBundle} from '../../i18n'
import {type DocumentPaneContextValue} from '../../panes/document/DocumentPaneContext'
import {type Panes} from '../../structureResolvers/useResolvedPanes'
import {type StructureToolContextValue} from '../../types'
import {DocumentTitle, StructureTitle} from './StructureTitle'

vi.mock('../../../core/preview/useValuePreview', () => ({useValuePreview: vi.fn()}))

const mockUseValuePreview = vi.mocked(useValuePreview)

const schema = createSchema({
  name: 'default',
  types: [
    defineType({
      name: 'author',
      title: 'Author',
      type: 'document',
      fields: [defineField({name: 'name', type: 'string'})],
    }),
    defineType({
      name: 'ledger',
      type: 'document',
      fields: [
        defineField({
          name: 'items',
          type: 'array',
          of: [{type: 'object', fields: [{name: 'amount', type: 'number'}]}],
        }),
      ],
    }),
  ],
})
const schemaType = schema.get('author') as ObjectSchemaType
const ledgerType = schema.get('ledger') as ObjectSchemaType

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
  overrides: Partial<
    Pick<DocumentPaneContextValue, 'displayed' | 'isDeleted' | 'ready' | 'schemaType' | 'title'>
  >,
): DocumentPaneContextValue {
  return {
    displayed: author('author-1', 'Foo'),
    isDeleted: false,
    ready: true,
    schemaType,
    ...overrides,
  } as DocumentPaneContextValue
}

async function renderTitle(value: DocumentPaneContextValue, children: ReactNode = null) {
  const TestProvider = await createTestProvider({
    client: createMockSanityClient() as any,
    resources: [structureUsEnglishLocaleBundle],
  })
  function Wrapper({children: content}: {children: ReactNode}) {
    return (
      <TestProvider>
        <StructureToolContext.Provider value={structureTool}>
          {content}
        </StructureToolContext.Provider>
      </TestProvider>
    )
  }
  const tree = (next: DocumentPaneContextValue) => (
    <>
      {children}
      <DocumentPaneContext.Provider value={next}>
        <DocumentTitle />
      </DocumentPaneContext.Provider>
    </>
  )
  const result = render(tree(value), {wrapper: Wrapper})
  return {rerender: (next: DocumentPaneContextValue) => result.rerender(tree(next))}
}

describe('DocumentTitle', () => {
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

  it('takes over from StructureTitle when the document pane has no title of its own', async () => {
    const resolvedPanes: Panes['resolvedPanes'] = [
      {id: 'content', type: 'list', title: 'Content'},
      {
        id: 'documentEditor',
        type: 'document',
        title: '',
        options: {id: 'author-1', type: 'author'},
      },
    ]
    await renderTitle(paneValue({}), <StructureTitle resolvedPanes={resolvedPanes} />)
    await waitFor(() => expect(document.title).toBe('Foo | My Structure Tool'))
  })

  it('keeps the preview title when the document pane also has a structure builder title', async () => {
    const resolvedPanes: Panes['resolvedPanes'] = [
      {id: 'content', type: 'list', title: 'Content'},
      {
        id: 'documentEditor',
        type: 'document',
        title: 'Pane Title',
        options: {id: 'author-1', type: 'author'},
      },
    ]
    await renderTitle(
      paneValue({title: 'Pane Title'}),
      <StructureTitle resolvedPanes={resolvedPanes} />,
    )
    await waitFor(() => expect(document.title).toBe('Foo | My Structure Tool'))
  })

  it('falls back to the structure builder title when the preview has no title', async () => {
    await renderTitle(paneValue({displayed: author('author-1', ''), title: 'Pane Title'}))
    await waitFor(() => expect(document.title).toBe('Pane Title | My Structure Tool'))
  })

  it('uses the structure builder title over a title Studio made up from field values', async () => {
    mockUseValuePreview.mockReturnValue({isLoading: false, value: {title: 'items: [{amount: 1}]'}})
    await renderTitle(
      paneValue({
        displayed: {...author('ledger-1', ''), _type: 'ledger'},
        schemaType: ledgerType,
        title: 'Pane Title',
      }),
    )
    await waitFor(() => expect(document.title).toBe('Pane Title | My Structure Tool'))
  })

  it('names the schema type for a new document', async () => {
    await renderTitle(paneValue({displayed: {_id: 'author-1', _type: 'author'}}))
    await waitFor(() => expect(document.title).toBe('New Author | My Structure Tool'))
  })

  it('falls back to untitled when the preview has no title', async () => {
    await renderTitle(paneValue({displayed: author('author-1', '')}))
    await waitFor(() => expect(document.title).toBe('Untitled | My Structure Tool'))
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
