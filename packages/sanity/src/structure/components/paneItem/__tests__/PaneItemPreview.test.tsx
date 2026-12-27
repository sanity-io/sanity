import {DocumentIcon} from '@sanity/icons/Document'
import {type SanityDocumentLike, type SortOrdering} from '@sanity/types'
import {render, screen} from '@testing-library/react'
import {defineConfig, defineField, defineType, type PerspectiveContextValue} from 'sanity'
import {PerspectiveContext} from 'sanity/_singletons'
import {describe, expect, it, vi} from 'vitest'

import {createTestPreviewStore} from '../../../../../test/testUtils/createTestPreviewStore'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {perspectiveContextValueMock} from '../../../../core/perspective/__mocks__/usePerspective.mock'
import {createSchema} from '../../../../core/schema/createSchema'
import {PaneItemPreview} from '../PaneItemPreview'

vi.mock('../../../../core/releases/hooks/useDocumentVersions', () => ({
  useDocumentVersions: () => ({versions: [], loading: false}),
}))

const bookType = defineType({
  name: 'book',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string'}),
    defineField({name: 'author', type: 'string'}),
    defineField({name: 'year', type: 'number'}),
  ],
  preview: {
    select: {title: 'title', author: 'author', year: 'year'},
    prepare({title, author, year}, viewOptions) {
      const sortedBy = viewOptions?.ordering?.by.map((entry) => entry.field).join(', ')
      return {
        title: `${title} (${year})`,
        subtitle: sortedBy ? `sorted by ${sortedBy}` : `by ${author}`,
        media: () => <span data-testid="book-cover" />,
      }
    },
  },
})

const schema = createSchema({name: 'default', types: [bookType]})

const dune: SanityDocumentLike = {
  _id: 'dune',
  _type: 'book',
  title: 'Dune',
  author: 'Frank Herbert',
  year: 1965,
}

const draftsPerspective: PerspectiveContextValue = {
  ...perspectiveContextValueMock,
  perspectiveStack: ['drafts'],
}
const publishedPerspective: PerspectiveContextValue = {
  ...perspectiveContextValueMock,
  perspectiveStack: ['published'],
}

async function renderRow(
  options: {
    documents?: SanityDocumentLike[]
    perspective?: PerspectiveContextValue
    sortOrder?: Pick<SortOrdering, 'by'>
    value?: SanityDocumentLike
  } = {},
) {
  const wrapper = await createTestProvider({
    config: defineConfig({projectId: 'test', dataset: 'test', schema: {types: [bookType]}}),
  })
  const value = options.value ?? dune

  return render(
    <PerspectiveContext.Provider value={options.perspective ?? draftsPerspective}>
      <PaneItemPreview
        documentPreviewStore={createTestPreviewStore(options.documents ?? [dune])}
        icon={DocumentIcon}
        layout="default"
        schemaType={schema.get('book')!}
        sortOrder={options.sortOrder}
        value={{_id: value._id, _type: value._type}}
      />
    </PerspectiveContext.Provider>,
    {wrapper},
  )
}

describe('PaneItemPreview', () => {
  it('shows the title, subtitle and media the schema prepares from the selected fields', async () => {
    await renderRow()

    expect(await screen.findByText('Dune (1965)')).toBeInTheDocument()
    expect(screen.getByText('by Frank Herbert')).toBeInTheDocument()
    expect(screen.getByTestId('book-cover')).toBeInTheDocument()
  })

  it("hands the list's ordering to the schema's prepare", async () => {
    await renderRow({
      sortOrder: {
        by: [
          {field: 'year', direction: 'desc'},
          {field: 'title', direction: 'asc'},
        ],
      },
    })

    expect(await screen.findByText('sorted by year, title')).toBeInTheDocument()
  })

  it('shows the document as seen in the current perspective', async () => {
    await renderRow({
      documents: [dune, {...dune, _id: 'drafts.dune', title: 'Dune Messiah', year: 1969}],
    })

    expect(await screen.findByText('Dune Messiah (1969)')).toBeInTheDocument()
  })

  it('falls back to the draft when the document is missing from the current perspective', async () => {
    await renderRow({
      documents: [{...dune, _id: 'drafts.dune', title: 'Dune Messiah', year: 1969}],
      perspective: publishedPerspective,
    })

    expect(await screen.findByText('Dune Messiah (1969)')).toBeInTheDocument()
  })

  it('shows the document id when the document cannot be found at all', async () => {
    await renderRow({documents: [], value: {_id: 'missing-book', _type: 'book'}})

    expect(await screen.findByText(/missing-book/)).toBeInTheDocument()
    expect(screen.queryByText(/\(\d+\)/)).toBeNull()
  })
})
