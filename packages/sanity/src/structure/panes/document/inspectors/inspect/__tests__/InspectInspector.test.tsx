import {type SanityDocument} from '@sanity/types'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, type Mock, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useStructureToolSetting} from '../../../../../useStructureToolSetting'
import {useDocumentPane} from '../../../useDocumentPane'
import {InspectInspector} from '../InspectInspector'

vi.mock('../../../../../useStructureToolSetting', () => ({
  useStructureToolSetting: vi.fn(),
}))
vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

const mockUseStructureToolSetting = useStructureToolSetting as Mock<typeof useStructureToolSetting>
const mockUseDocumentPane = useDocumentPane as Mock

const value = {_id: 'doc', _type: 'author', name: 'Current name'}

async function renderInspector({
  displayed = value,
  storedViewMode = 'parsed',
}: {
  displayed?: Partial<SanityDocument> | null
  storedViewMode?: string
} = {}) {
  const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
  const onClose = vi.fn()
  const setViewMode = vi.fn()
  mockUseStructureToolSetting.mockReturnValue([storedViewMode, setViewMode])
  mockUseDocumentPane.mockReturnValue({displayed, paneKey: 'test-pane', value})

  render(<InspectInspector documentId="doc" documentType="author" onClose={onClose} />, {wrapper})

  return {onClose, setViewMode}
}

function findTab(name: 'Parsed' | 'Raw JSON') {
  return screen.findByRole('tab', {name})
}

describe('InspectInspector', () => {
  test('shows the stored view mode', async () => {
    await renderInspector({storedViewMode: 'raw'})

    expect(await findTab('Raw JSON')).toHaveAttribute('aria-selected', 'true')
    expect(await findTab('Parsed')).toHaveAttribute('aria-selected', 'false')
  })

  test('falls back to the parsed view for an unknown stored view mode', async () => {
    await renderInspector({storedViewMode: 'not-a-view-mode'})

    expect(await findTab('Parsed')).toHaveAttribute('aria-selected', 'true')
    expect(await findTab('Raw JSON')).toHaveAttribute('aria-selected', 'false')
  })

  test('stores the view mode picked in the tabs', async () => {
    const {setViewMode} = await renderInspector()

    await userEvent.click(await findTab('Raw JSON'))

    expect(setViewMode).toHaveBeenCalledWith('raw')
  })

  test('shows the displayed document, such as a revision, rather than the current value', async () => {
    await renderInspector({
      displayed: {_id: 'doc', _type: 'author', name: 'Revision name'},
      storedViewMode: 'raw',
    })

    const tabPanel = await screen.findByRole('tabpanel')
    expect(tabPanel).toHaveTextContent('"name": "Revision name"')
    expect(tabPanel).not.toHaveTextContent('Current name')
  })

  test('shows the current value when no document is displayed', async () => {
    await renderInspector({displayed: null, storedViewMode: 'raw'})

    expect(await screen.findByRole('tabpanel')).toHaveTextContent('"name": "Current name"')
  })

  test('closes from the button in its header', async () => {
    const {onClose} = await renderInspector()

    await userEvent.click(await screen.findByRole('button', {name: 'Close inspector'}))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
