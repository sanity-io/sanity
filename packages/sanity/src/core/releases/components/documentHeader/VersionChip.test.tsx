import {fireEvent, render, screen, within} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useVersionContextMenu} from '../../hooks/useVersionContextMenu'
import {type LATEST, PUBLISHED} from '../../util/const'
import {VersionChip} from './VersionChip'

vi.mock('../../hooks/useVersionContextMenu', () => ({
  useVersionContextMenu: vi.fn(),
}))

const mockUseVersionContextMenu = vi.mocked(useVersionContextMenu)

const contextValues = {
  documentGroupId: 'foo',
  versionId: 'foo',
  documentType: 'author',
  releases: [],
  releasesLoading: false,
  isVersion: false,
}

const noop = () => {}
const emptyMenuAction = {
  icon: undefined,
  text: '',
  tone: 'default' as const,
  onClick: noop,
  disabled: false,
}

function mockContextMenu(
  sourceReleasePerspective: typeof LATEST | typeof PUBLISHED,
  handleContextMenu: () => void = noop,
) {
  mockUseVersionContextMenu.mockReturnValue({
    contextMenu: {open: false},
    handleContextMenu,
    closeContextMenu: noop,
    popoverRef: {current: null},
    referenceElement: null,
    setReferenceElement: noop,
    dialogState: 'idle',
    closeDialog: noop,
    openDiscardDialog: noop,
    openCreateReleaseDialog: noop,
    handleCopyToDrafts: async () => {},
    handleAddVersion: async () => {},
    isScheduledDraft: false,
    scheduledDraftMenuActions: {
      actions: {
        publishNow: emptyMenuAction,
        pauseToEdit: emptyMenuAction,
        deleteSchedule: {...emptyMenuAction, tone: 'critical'},
        schedulePublish: emptyMenuAction,
      },
      dialogs: null,
      isPerformingOperation: false,
      selectedAction: null,
      handleDialogClose: noop,
    },
    sourceReleasePerspective,
  })
}

async function openContextMenu(bundleId: string, versionId: string, releasesEnabled: boolean) {
  const handleContextMenu = vi.fn()
  mockContextMenu(PUBLISHED, handleContextMenu)
  const wrapper = await createTestProvider({
    config: {releases: {enabled: releasesEnabled}, scheduledDrafts: {enabled: true}},
  })

  render(
    <VersionChip
      selected={false}
      text="Chip"
      tone="neutral"
      onClick={noop}
      contextValues={{...contextValues, bundleId, versionId}}
    />,
    {wrapper},
  )

  fireEvent.contextMenu(screen.getByRole('button', {name: 'Chip'}))
  return handleContextMenu
}

describe('VersionChip', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Element.prototype.scroll = vi.fn()
  })

  it('keeps the draft avatar caution when the chip acts on the published document', async () => {
    mockContextMenu(PUBLISHED)
    const wrapper = await createTestProvider()

    render(
      <VersionChip
        selected={false}
        text="Draft"
        tone="neutral"
        onClick={noop}
        contextValues={{...contextValues, bundleId: 'draft'}}
      />,
      {wrapper},
    )

    const chip = screen.getByRole('button', {name: 'Draft'})
    expect(within(chip).getByTestId('release-avatar-caution')).toBeInTheDocument()
    expect(within(chip).queryByTestId('release-avatar-positive')).not.toBeInTheDocument()
  })

  it('keeps the published avatar positive', async () => {
    mockContextMenu(PUBLISHED)
    const wrapper = await createTestProvider()

    render(
      <VersionChip
        selected
        text="Published"
        tone="positive"
        onClick={noop}
        contextValues={{...contextValues, bundleId: 'published'}}
      />,
      {wrapper},
    )

    const chip = screen.getByRole('button', {name: 'Published'})
    expect(within(chip).getByTestId('release-avatar-positive')).toBeInTheDocument()
  })

  describe('context menu', () => {
    it('does not open on the published chip when releases are disabled', async () => {
      const handleContextMenu = await openContextMenu('published', 'foo', false)
      expect(handleContextMenu).not.toHaveBeenCalled()
    })

    it('opens on the draft chip when releases are disabled', async () => {
      const handleContextMenu = await openContextMenu('draft', 'drafts.foo', false)
      expect(handleContextMenu).toHaveBeenCalledOnce()
    })

    it('does not open on the draft chip when there is no draft and releases are disabled', async () => {
      const handleContextMenu = await openContextMenu('draft', 'foo', false)
      expect(handleContextMenu).not.toHaveBeenCalled()
    })

    it('opens on a release chip when releases are disabled', async () => {
      const handleContextMenu = await openContextMenu('rabc', 'versions.rabc.foo', false)
      expect(handleContextMenu).toHaveBeenCalledOnce()
    })

    it('opens on a scheduled draft chip when releases are disabled', async () => {
      const handleContextMenu = await openContextMenu(
        'rscheduled',
        'versions.rscheduled.foo',
        false,
      )
      expect(handleContextMenu).toHaveBeenCalledOnce()
    })

    it('opens on the published chip when releases are enabled', async () => {
      const handleContextMenu = await openContextMenu('published', 'foo', true)
      expect(handleContextMenu).toHaveBeenCalledOnce()
    })
  })
})
