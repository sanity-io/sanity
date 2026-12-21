import {PortalProvider} from '@sanity/ui'
import {render, screen} from '@testing-library/react'
import {afterEach, beforeAll, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {mockDocumentEditorHost} from '../../__mocks__/documentEditorHost.mock'
import {DocumentPanelFooter} from '../DocumentPanelFooter'

vi.mock('../../hooks/useDocumentEditorInfo', () => ({
  useDocumentEditorInfo: () => ({host: mockDocumentEditorHost()}),
}))

vi.mock('../statusBar/DocumentStatusBar', async () => {
  const {usePortal} = await import('@sanity/ui')

  return {
    DocumentStatusBar: () => (
      <span data-testid="document-status-bar" data-portal-id={usePortal().element?.id} />
    ),
  }
})

let wrapper: React.ComponentType<{children: React.ReactNode}>

function renderFooter() {
  render(
    <DocumentPanelFooter
      documentPanelPortalElement={null}
      setFooterElement={vi.fn()}
      setActionsBoxElement={vi.fn()}
    />,
    {wrapper},
  )
}

beforeAll(async () => {
  wrapper = await createTestProvider()
})

describe('DocumentPanelFooter', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it("puts the status bar and document actions in the host's pane footer", async () => {
    renderFooter()

    const statusBar = await screen.findByTestId('document-status-bar')

    expect(screen.getByTestId('pane-footer')).toContainElement(statusBar)
  })

  it('keeps the surrounding portal element for the status bar popovers', async () => {
    const paneToolPortal = document.createElement('div')
    paneToolPortal.id = 'structure-tool-portal'
    render(
      <PortalProvider element={paneToolPortal}>
        <DocumentPanelFooter
          documentPanelPortalElement={null}
          setFooterElement={vi.fn()}
          setActionsBoxElement={vi.fn()}
        />
      </PortalProvider>,
      {wrapper},
    )

    expect(await screen.findByTestId('document-status-bar')).toHaveAttribute(
      'data-portal-id',
      'structure-tool-portal',
    )
  })
})
