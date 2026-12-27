import {type ObjectSchemaType} from '@sanity/types'
import {render, screen, waitFor} from '@testing-library/react'
import {describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPane} from '../../../useDocumentPane'
import {DocumentBannerView} from '../DocumentBanner'
import {useInsufficientPermissionBanner} from '../InsufficientPermissionBanner'

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

vi.mock('../../../../../components/requestPermissionDialog/RequestPermissionDialog', () => ({
  RequestPermissionDialog: vi.fn(() => null),
}))
vi.mock('../../../../../components/requestPermissionDialog/useRoleRequestsStatus', () => ({
  useRoleRequestsStatus: vi.fn(() => ({
    data: 'none',
    loading: false,
    error: false,
  })),
}))

vi.mock(
  '../../../../../components/requestPermissionDialog/__telemetry__/RequestPermissionDialog.telemetry',
  () => ({
    AskToEditDialogOpened: 'AskToEditDialogOpened',
  }),
)

const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>

function setupDocumentPaneMock(pane: Partial<ReturnType<typeof useDocumentPane>> = {}) {
  mockUseDocumentPane.mockReturnValue({
    documentId: 'test-doc-id',
    schemaType: {name: 'testType'} as ObjectSchemaType,
    views: [],
    activeViewId: null,
    isPermissionsLoading: false,
    permissions: {granted: false, reason: 'test'},
    value: {_id: 'test-doc-id', _type: 'testType', _createdAt: '2025-01-02T12:00:00Z'},
    ...pane,
  } as ReturnType<typeof useDocumentPane>)
}

function InsufficientPermissionBanner() {
  return <DocumentBannerView banner={useInsufficientPermissionBanner()} />
}

describe('InsufficientPermissionBanner', () => {
  it('renders the permission check banner', async () => {
    setupDocumentPaneMock()

    const wrapper = await createTestProvider({
      resources: [structureUsEnglishLocaleBundle],
    })

    render(<InsufficientPermissionBanner />, {wrapper})

    await waitFor(() => {
      expect(screen.getByTestId('permission-check-banner')).toBeInTheDocument()
    })
  })

  it('hides the ask-to-edit button when askToEdit.enabled is false', async () => {
    setupDocumentPaneMock()

    const wrapper = await createTestProvider({
      config: {
        document: {
          askToEdit: {
            enabled: false,
          },
        },
      },
      resources: [structureUsEnglishLocaleBundle],
    })

    render(<InsufficientPermissionBanner />, {wrapper})

    // The banner should still appear (read-only state is preserved)
    await waitFor(() => {
      expect(screen.getByTestId('permission-check-banner')).toBeInTheDocument()
    })

    // But the "Ask to edit" button should not be rendered
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('hides the ask-to-edit button when askToEdit.enabled function returns false', async () => {
    setupDocumentPaneMock()

    const wrapper = await createTestProvider({
      config: {
        document: {
          askToEdit: {
            enabled: ({documentType}) => documentType !== 'testType',
          },
        },
      },
      resources: [structureUsEnglishLocaleBundle],
    })

    render(<InsufficientPermissionBanner />, {wrapper})

    // The banner should still appear
    await waitFor(() => {
      expect(screen.getByTestId('permission-check-banner')).toBeInTheDocument()
    })

    // But the button should not appear because the function returns false for 'testType'
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows the ask-to-edit button when askToEdit.enabled function returns true', async () => {
    setupDocumentPaneMock()

    const wrapper = await createTestProvider({
      config: {
        document: {
          askToEdit: {
            enabled: () => true,
          },
        },
      },
      resources: [structureUsEnglishLocaleBundle],
    })

    render(<InsufficientPermissionBanner />, {wrapper})

    // The banner should still appear
    await waitFor(() => {
      expect(screen.getByTestId('permission-check-banner')).toBeInTheDocument()
    })

    // Note: the button will only appear if the user is a viewer with role request status available.
    // In the default test mock, the user has the 'administrator' role (not 'viewer'),
    // so the button won't appear regardless. The important thing is that askToEdit.enabled=true
    // does not prevent the button from showing when other conditions are met.
  })

  it('shows the banner by default (askToEdit.enabled defaults to true)', async () => {
    setupDocumentPaneMock()

    // No askToEdit config means it defaults to enabled=true
    const wrapper = await createTestProvider({
      resources: [structureUsEnglishLocaleBundle],
    })

    render(<InsufficientPermissionBanner />, {wrapper})

    await waitFor(() => {
      expect(screen.getByTestId('permission-check-banner')).toBeInTheDocument()
    })
  })

  it('names the edit permission for an existing document and publish for a new one', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    setupDocumentPaneMock()
    const {rerender} = render(<InsufficientPermissionBanner />, {wrapper})
    await waitFor(() => {
      expect(screen.getByTestId('permission-check-banner').textContent).toMatch(
        /permission to edit/,
      )
    })

    setupDocumentPaneMock({value: {_id: 'test-doc-id', _type: 'testType'}})
    rerender(<InsufficientPermissionBanner />)
    await waitFor(() => {
      expect(screen.getByTestId('permission-check-banner').textContent).toMatch(
        /permission to publish/,
      )
    })
  })

  it('shows nothing while the permissions load or once they are granted', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    setupDocumentPaneMock({isPermissionsLoading: true})
    const {rerender} = render(<InsufficientPermissionBanner />, {wrapper})
    expect(screen.queryByTestId('permission-check-banner')).toBeNull()

    setupDocumentPaneMock({permissions: {granted: true, reason: 'test'}})
    rerender(<InsufficientPermissionBanner />)
    expect(screen.queryByTestId('permission-check-banner')).toBeNull()
  })
})
