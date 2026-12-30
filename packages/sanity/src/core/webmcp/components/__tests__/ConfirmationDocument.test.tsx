import {render, screen} from '@testing-library/react'
import {expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {studioDefaultLocaleResources} from '../../../i18n/bundles/studio'
import {useValuePreview} from '../../../preview/useValuePreview'
import {activeASAPRelease} from '../../../releases/__fixtures__/release.fixture'
import {useActiveReleases} from '../../../releases/store/useActiveReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../releases/util/getReleaseIdFromReleaseDocumentId'
import {webmcpUsEnglishLocaleBundle} from '../../i18n'
import {ConfirmationDocument} from '../ConfirmationDocument'

vi.mock('../../../preview/useValuePreview')
vi.mock('../../../releases/store/useActiveReleases')

const releaseId = getReleaseIdFromReleaseDocumentId(activeASAPRelease._id)

test.each([
  ['drafts', 'Draft'],
  ['published', 'Published'],
  [releaseId, activeASAPRelease.metadata.title!],
])('names the document and its version %s', async (version, versionTitle) => {
  vi.mocked(useValuePreview).mockReturnValue({isLoading: false, value: {title: 'Ada'}})
  vi.mocked(useActiveReleases).mockReturnValue({
    data: [activeASAPRelease],
    byId: new Map([[activeASAPRelease._id, activeASAPRelease]]),
    loading: false,
    dispatch: vi.fn(),
  })
  const TestProvider = await createTestProvider({
    config: {
      schema: {
        types: [
          {
            name: 'author',
            title: 'Author',
            type: 'document',
            fields: [{name: 'a', type: 'string'}],
          },
        ],
      },
    },
    resources: [studioDefaultLocaleResources, webmcpUsEnglishLocaleBundle],
  })
  render(
    <TestProvider>
      <dl>
        <ConfirmationDocument
          document={{
            id: 'a',
            type: 'author',
            version,
            current: null,
            draft: null,
            published: null,
            revision: 'r1',
          }}
        />
      </dl>
    </TestProvider>,
  )

  expect(await screen.findByText('Ada (Author)')).toBeInTheDocument()
  expect(screen.getByText(versionTitle)).toBeInTheDocument()
  expect(vi.mocked(useValuePreview).mock.lastCall![0]).toMatchObject({perspectiveStack: [version]})
})
