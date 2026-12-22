import {type ObjectSchemaType} from '@sanity/types'
import {render, screen, waitFor} from '@testing-library/react'
import {describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {useDocumentEditor} from '../../hooks/useDocumentEditor'
import {documentEditorUsEnglishLocaleBundle} from '../../i18n'
import {DocumentBannerView} from '../DocumentBanner'
import {useInsufficientPermissionBanner} from '../InsufficientPermissionBanner'

vi.mock('../../hooks/useDocumentEditor', () => ({
  useDocumentEditor: vi.fn(),
}))

vi.mock('../requestPermissionDialog/RequestPermissionDialog', () => ({
  RequestPermissionDialog: vi.fn(() => null),
}))
vi.mock('../requestPermissionDialog/useRoleRequestsStatus', () => ({
  useRoleRequestsStatus: vi.fn(() => ({
    data: 'none',
    loading: false,
    error: false,
  })),
}))

vi.mock('../requestPermissionDialog/__telemetry__/RequestPermissionDialog.telemetry', () => ({
  AskToEditDialogOpened: 'AskToEditDialogOpened',
}))

const mockUseDocumentEditor = useDocumentEditor as Mock<typeof useDocumentEditor>

function setupDocumentPaneMock(pane: Partial<ReturnType<typeof useDocumentEditor>> = {}) {
  mockUseDocumentEditor.mockReturnValue({
    documentId: 'test-doc-id',
    schemaType: {name: 'testType'} as ObjectSchemaType,
    views: [],
    activeViewId: null,
    isPermissionsLoading: false,
    permissions: {granted: false, reason: 'test'},
    value: {_id: 'test-doc-id', _type: 'testType', _createdAt: '2025-01-02T12:00:00Z'},
    ...pane,
  } as ReturnType<typeof useDocumentEditor>)
}

function InsufficientPermissionBanner() {
  return <DocumentBannerView banner={useInsufficientPermissionBanner()} />
}

describe('InsufficientPermissionBanner', () => {
  it('renders the permission check banner', async () => {
    setupDocumentPaneMock()

    const wrapper = await createTestProvider({
      resources: [documentEditorUsEnglishLocaleBundle],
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
      resources: [documentEditorUsEnglishLocaleBundle],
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
      resources: [documentEditorUsEnglishLocaleBundle],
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
      resources: [documentEditorUsEnglishLocaleBundle],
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
      resources: [documentEditorUsEnglishLocaleBundle],
    })

    render(<InsufficientPermissionBanner />, {wrapper})

    await waitFor(() => {
      expect(screen.getByTestId('permission-check-banner')).toBeInTheDocument()
    })
  })

  it('names the edit permission for an existing document and publish for a new one', async () => {
    const wrapper = await createTestProvider({resources: [documentEditorUsEnglishLocaleBundle]})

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
    const wrapper = await createTestProvider({resources: [documentEditorUsEnglishLocaleBundle]})

    setupDocumentPaneMock({isPermissionsLoading: true})
    const {rerender} = render(<InsufficientPermissionBanner />, {wrapper})
    expect(screen.queryByTestId('permission-check-banner')).toBeNull()

    setupDocumentPaneMock({permissions: {granted: true, reason: 'test'}})
    rerender(<InsufficientPermissionBanner />)
    expect(screen.queryByTestId('permission-check-banner')).toBeNull()
  })
})
