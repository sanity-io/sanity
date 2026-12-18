import {render, screen} from '@testing-library/react'
import {type ReleaseDocument} from 'sanity'
import {describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPane} from '../../../useDocumentPane'
import {ArchivedSelectedReleaseBanner, DeletedDocumentBanner} from '../DeletedDocumentBanners'

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>

const archivedRelease = {
  _id: '_.releases.rWinter',
  _type: 'system.release',
  _rev: 'rev-winter',
  _createdAt: '2025-01-02T12:00:00Z',
  _updatedAt: '2025-01-03T12:00:00Z',
  name: 'rWinter',
  state: 'archived',
  metadata: {title: 'Winter campaign', releaseType: 'asap'},
} satisfies ReleaseDocument

describe('DeletedDocumentBanner', () => {
  it('says the document was deleted and offers to restore it', async () => {
    mockUseDocumentPane.mockReturnValue({
      documentId: 'test',
      documentType: 'article',
    } as ReturnType<typeof useDocumentPane>)
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<DeletedDocumentBanner />, {wrapper})

    expect(screen.getByTestId('deleted-document-banner')).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Restore most recent revision'})).toBeInTheDocument()
  })
})

describe('ArchivedSelectedReleaseBanner', () => {
  it('names the archived release', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<ArchivedSelectedReleaseBanner release={archivedRelease} />, {wrapper})

    expect(screen.getByTestId('deleted-release-banner')).toHaveTextContent('Winter campaign')
  })
})
