import {render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentVersions} from '../../../../core/releases/hooks/useDocumentVersions'
import {structureUsEnglishLocaleBundle} from '../../../i18n'
import {ConfirmDeleteDialog} from '../ConfirmDeleteDialog'
import {useReferringDocuments} from '../useReferringDocuments'

vi.mock('../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))

vi.mock('../useReferringDocuments', () => ({
  useReferringDocuments: vi.fn(),
}))

// Keep the real ConfirmDeleteDialogBody so the count-aware confirmation copy is
// exercised; only stub VersionsPreviewList, which previews each version through
// the preview store (no data in this test).
vi.mock('../VersionsPreviewList', () => ({
  VersionsPreviewList: () => null,
}))

vi.mock('../ReferencePreviewLink', () => ({
  ReferencePreviewLink: ({value}: {value: {_id: string}}) => <span>{value._id}</span>,
}))

vi.mock('../../DocTitle', () => ({
  DocTitle: () => <span>Doc title</span>,
}))

const mockUseDocumentVersions = useDocumentVersions as Mock<typeof useDocumentVersions>
const mockUseReferringDocuments = useReferringDocuments as Mock<typeof useReferringDocuments>

const noReferences = {
  internalReferences: {totalCount: 0, references: []},
  crossDatasetReferences: {totalCount: 0, references: []},
  isLoading: false,
  totalCount: 0,
  projectIds: [],
  datasetNames: [],
  hasUnknownDatasetNames: false,
} as unknown as ReturnType<typeof useReferringDocuments>

const withVersions = (count: number) =>
  ({
    data: Array.from({length: count}, (_, i) => `versions.r${i}.doc`),
    loading: false,
  }) as unknown as ReturnType<typeof useDocumentVersions>

describe('ConfirmDeleteDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseReferringDocuments.mockReturnValue(noReferences)
  })

  it('uses single-document copy when only one version exists', async () => {
    mockUseDocumentVersions.mockReturnValue(withVersions(1))
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<ConfirmDeleteDialog id="doc1" type="post" onCancel={vi.fn()} onConfirm={vi.fn()} />, {
      wrapper,
    })

    expect(await screen.findByText('Delete document')).toBeInTheDocument()
    expect(screen.queryByText('Delete all versions')).not.toBeInTheDocument()
    // The body confirmation copy is singular too.
    expect(screen.getByText('Are you sure you want to delete this document?')).toBeInTheDocument()
  })

  it('uses all-versions copy when multiple versions exist', async () => {
    mockUseDocumentVersions.mockReturnValue(withVersions(3))
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<ConfirmDeleteDialog id="doc1" type="post" onCancel={vi.fn()} onConfirm={vi.fn()} />, {
      wrapper,
    })

    expect(await screen.findByText('Delete all versions')).toBeInTheDocument()
    // The body confirmation copy is the plural variant.
    expect(
      screen.getByText('Are you sure you want to delete all the versions of this document?'),
    ).toBeInTheDocument()
  })

  it('uses single-document copy on the delete-anyway button when references exist', async () => {
    mockUseDocumentVersions.mockReturnValue(withVersions(1))
    mockUseReferringDocuments.mockReturnValue({
      ...noReferences,
      totalCount: 2,
    } as unknown as ReturnType<typeof useReferringDocuments>)
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<ConfirmDeleteDialog id="doc1" type="post" onCancel={vi.fn()} onConfirm={vi.fn()} />, {
      wrapper,
    })

    expect(await screen.findByText('Delete anyway')).toBeInTheDocument()
    expect(screen.queryByText('Delete all versions anyway')).not.toBeInTheDocument()
  })

  it('hides the confirm button while the version count loads', async () => {
    mockUseDocumentVersions.mockReturnValue({data: [], loading: true} as unknown as ReturnType<
      typeof useDocumentVersions
    >)
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<ConfirmDeleteDialog id="doc1" type="post" onCancel={vi.fn()} onConfirm={vi.fn()} />, {
      wrapper,
    })

    expect(screen.queryByText('Delete document')).not.toBeInTheDocument()
    expect(screen.queryByText('Delete all versions')).not.toBeInTheDocument()
    expect(screen.queryByText('Delete all versions anyway')).not.toBeInTheDocument()
  })

  it('skips incoming ref validations on versions and shows a simple unpublish confirm when incoming refs are disabled', async () => {
    mockUseDocumentVersions.mockReturnValue(withVersions(1))
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(
      <ConfirmDeleteDialog
        id="doc1"
        type="post"
        action="unpublish"
        checkIncomingReferences={false}
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
      />,
      {wrapper},
    )

    expect(mockUseReferringDocuments).toHaveBeenCalledWith('doc1', {enabled: false})
    expect(await screen.findByText('Unpublish now')).toBeInTheDocument()
    expect(screen.queryByText('Unpublish anyway')).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toHaveTextContent(
      'Are you sure you want to unpublish “Doc title”?',
    )
  })

  it('uses weak-reference copy when every referring document points weakly', async () => {
    mockUseDocumentVersions.mockReturnValue(withVersions(1))
    mockUseReferringDocuments.mockReturnValue({
      ...noReferences,
      totalCount: 1,
      onlyWeakReferences: true,
      internalReferences: {
        totalCount: 1,
        references: [{_id: '_.releases.r1', _type: 'system.release'}],
      },
    } as unknown as ReturnType<typeof useReferringDocuments>)
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<ConfirmDeleteDialog id="doc1" type="post" onCancel={vi.fn()} onConfirm={vi.fn()} />, {
      wrapper,
    })

    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'The following documents refer to “Doc title” and will point at a missing document if you delete it:',
    )
    expect(screen.getByRole('dialog')).not.toHaveTextContent('You may not be able to delete')
  })

  it('uses weak-reference copy for unpublish when every referring document points weakly', async () => {
    mockUseDocumentVersions.mockReturnValue(withVersions(1))
    mockUseReferringDocuments.mockReturnValue({
      ...noReferences,
      totalCount: 1,
      onlyWeakReferences: true,
      internalReferences: {
        totalCount: 1,
        references: [{_id: '_.releases.r1', _type: 'system.release'}],
      },
    } as unknown as ReturnType<typeof useReferringDocuments>)
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(
      <ConfirmDeleteDialog
        id="doc1"
        type="post"
        action="unpublish"
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
      />,
      {wrapper},
    )

    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'The following documents refer to “Doc title” and will point at a missing document if you unpublish it:',
    )
    expect(screen.getByRole('dialog')).not.toHaveTextContent('You may not be able to unpublish')
  })

  it('keeps the blocking warning when strong or unknown references exist', async () => {
    mockUseDocumentVersions.mockReturnValue(withVersions(1))
    mockUseReferringDocuments.mockReturnValue({
      ...noReferences,
      totalCount: 1,
      onlyWeakReferences: false,
      internalReferences: {
        totalCount: 1,
        references: [{_id: 'article-1', _type: 'article'}],
      },
    } as unknown as ReturnType<typeof useReferringDocuments>)
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<ConfirmDeleteDialog id="doc1" type="post" onCancel={vi.fn()} onConfirm={vi.fn()} />, {
      wrapper,
    })

    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'You may not be able to delete “Doc title” because the following documents refer to it:',
    )
  })
})
