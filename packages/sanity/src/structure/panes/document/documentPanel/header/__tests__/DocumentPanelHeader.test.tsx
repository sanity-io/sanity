import {queryHelpers, render, screen} from '@testing-library/react'
import {type useWorkspace, type WorkspaceOptions} from 'sanity'
import {afterEach, beforeAll, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {type DocumentPresence} from '../../../../../../core/store/presence/types'
import {usePaneState} from '../../../../../../document-editor/hooks/usePaneState'
import {usePane} from '../../../../../components/pane/usePane'
import {usePaneRouter} from '../../../../../components/paneRouter/usePaneRouter'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {mockDocumentEditorHost} from '../../../__mocks__/documentEditorHost.mock'
import {type DocumentPaneContextValue} from '../../../DocumentPaneContext'
import {useDocumentPane} from '../../../useDocumentPane'
import {useDocumentPaneInfo} from '../../../useDocumentPaneInfo'
import {DocumentPanelHeader} from '../DocumentPanelHeader'

vi.mock('../../../useDocumentPane')
vi.mock('../../../useDocumentPaneInfo')
vi.mock('../../../../../components/pane/usePane')
vi.mock('../../../../../../document-editor/hooks/usePaneState')
vi.mock('../../../../../components/paneRouter/usePaneRouter')

vi.mock('../DocumentHeaderTitle', () => ({
  DocumentHeaderTitle: () => <span data-testid="document-header-title">Title</span>,
}))

vi.mock('../perspective/DocumentPerspectiveList', () => ({
  DocumentPerspectiveList: () => <span>Draft</span>,
}))

vi.mock('../CopyDocumentActions', () => ({
  CopyDocumentActions: () => <span data-testid="copy-document-actions" />,
}))

vi.mock('../DocumentGroupInventoryButton', () => ({
  DocumentGroupInventoryButton: () => <span data-testid="document-group-inventory-button" />,
}))

vi.mock('../DocumentPanelNavigation/DocumentPanelNavigation', () => ({
  DocumentPanelNavigation: () => <span>Published</span>,
}))

/**
 * Variants switch the inventory on when the config resolves, so a test that needs variants
 * without the inventory overrides the resolved `beta` instead.
 */
const workspaceBeta = vi.hoisted(() => ({override: undefined as WorkspaceOptions['beta']}))

/** Presence for the document across all of its versions, as the presence store reports it. */
const documentPresence = vi.hoisted(() => ({current: [] as DocumentPresence[]}))

vi.mock('../../../../../../core/store/presence/useDocumentPresence', () => ({
  useDocumentPresence: () => documentPresence.current,
}))

// The avatar stack needs the user colour context; the tests only need who it was handed.
vi.mock('../../../../../../core/presence/FieldPresence', async (importOriginal) => ({
  ...(await importOriginal()),
  FieldPresenceInner: ({presence}: {presence: DocumentPresence[]}) => (
    <span data-testid="presence-users">{presence.map((item) => item.user.id).join(',')}</span>
  ),
}))

vi.mock('sanity', async (importOriginal) => {
  const actual = await importOriginal<{useWorkspace: typeof useWorkspace}>()
  return {
    ...actual,
    useWorkspace: () => {
      const workspace = actual.useWorkspace()
      return workspaceBeta.override ? {...workspace, beta: workspaceBeta.override} : workspace
    },
  }
})

// Typed as a partial so every field below is checked against the real context, without
// having to build the ~40 fields the header never reads.
const mockUseDocumentPane = useDocumentPane as Mock<() => Partial<DocumentPaneContextValue>>
const mockUseDocumentPaneInfo = useDocumentPaneInfo as Mock<
  () => Partial<ReturnType<typeof useDocumentPaneInfo>>
>
const mockUsePane = usePane as Mock<typeof usePane>
const mockUsePaneState = usePaneState as Mock<typeof usePaneState>
const mockUsePaneRouter = usePaneRouter as Mock<typeof usePaneRouter>

let wrapper: React.ComponentType<{children: React.ReactNode}>

const host = mockDocumentEditorHost({
  features: {backButton: false, resizablePanes: true, reviewChanges: true, splitViews: false},
})

function documentPaneValue(): Partial<DocumentPaneContextValue> {
  return {
    documentId: 'doc-1',
    host,
    value: {_id: 'drafts.doc-1', _type: 'article'},
    connectionState: 'connected',
    editState: null,
    menuItemGroups: [],
    views: [],
    unstable_languageFilter: [],
    onMenuAction: vi.fn(),
    onPaneClose: vi.fn(),
    onSetMaximizedPane: vi.fn(),
  }
}

function queryToolbars() {
  return queryHelpers.queryAllByAttribute('data-sanity-document-toolbar', document.body, '')
}

async function mountHeader(
  options: {
    container?: 'document-perspective-list' | 'document-panel-navigation'
    wrapper?: React.ComponentType<{children: React.ReactNode}>
  } = {},
) {
  const {container = 'document-perspective-list'} = options
  render(<DocumentPanelHeader menuItems={[]} />, {wrapper: options.wrapper ?? wrapper})
  // The locale provider suspends on first render, so wait for the toolbar to come through.
  await screen.findByTestId(container)
}

beforeAll(async () => {
  wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
})

describe('DocumentPanelHeader', () => {
  beforeEach(() => {
    mockUseDocumentPane.mockReturnValue(documentPaneValue())
    mockUseDocumentPaneInfo.mockReturnValue({host})
    mockUsePane.mockReturnValue({collapsed: false, isLast: true} as ReturnType<typeof usePane>)
    mockUsePaneState.mockReturnValue({collapsed: false, isLast: true})
    mockUsePaneRouter.mockReturnValue({index: 0, hasGroupSiblings: false} as ReturnType<
      typeof usePaneRouter
    >)
  })

  afterEach(() => {
    workspaceBeta.override = undefined
    documentPresence.current = []
    vi.clearAllMocks()
  })

  it('marks the toolbar with the attribute a host selects on to hide it', async () => {
    await mountHeader()

    expect(queryToolbars()).toHaveLength(1)
  })

  it('puts the attribute on an ancestor of the controls at both ends of the toolbar', async () => {
    await mountHeader()

    const [toolbar] = queryToolbars()

    expect(toolbar).toContainElement(screen.getByTestId('document-perspective-list'))
    expect(toolbar).toContainElement(screen.getByTestId('focus-pane-button-focus'))
  })

  it('leaves out the manage versions button when the document group inventory is disabled', async () => {
    await mountHeader()

    expect(screen.queryByTestId('document-group-inventory-button')).toBeNull()
  })

  it('leaves the manage versions button to the bottom bar', async () => {
    const inventoryWrapper = await createTestProvider({
      resources: [structureUsEnglishLocaleBundle],
      config: {beta: {documentGroupInventory: {enabled: true}}},
    })

    render(<DocumentPanelHeader menuItems={[]} />, {wrapper: inventoryWrapper})

    await screen.findByTestId('copy-document-actions')
    expect(screen.queryByTestId('action-document-group-inventory')).toBeNull()
  })

  it('renders the perspective list when neither variants nor the inventory are enabled', async () => {
    await mountHeader()

    expect(screen.queryByTestId('document-panel-navigation')).toBeNull()
  })

  it('renders the document panel navigation when the document group inventory is enabled', async () => {
    const inventoryWrapper = await createTestProvider({
      resources: [structureUsEnglishLocaleBundle],
      config: {beta: {documentGroupInventory: {enabled: true}}},
    })

    await mountHeader({container: 'document-panel-navigation', wrapper: inventoryWrapper})

    expect(screen.queryByTestId('document-perspective-list')).toBeNull()
  })

  it('renders the document panel navigation for variants without the inventory', async () => {
    workspaceBeta.override = {
      variants: {enabled: true},
      documentGroupInventory: {enabled: false},
    }

    await mountHeader({container: 'document-panel-navigation'})

    expect(screen.queryByTestId('document-perspective-list')).toBeNull()
    expect(screen.queryByTestId('document-group-inventory-button')).toBeNull()
  })

  it('leaves the attribute off the collapsed pane header', async () => {
    mockUsePane.mockReturnValue({collapsed: true, isLast: false} as ReturnType<typeof usePane>)
    mockUsePaneState.mockReturnValue({collapsed: true, isLast: false})
    // The header shows its title once the snapshots of the (new) document have loaded.
    mockUseDocumentPane.mockReturnValue({
      ...documentPaneValue(),
      editState: {
        id: 'doc-1',
        type: 'test',
        draft: null,
        published: null,
        version: null,
        liveEdit: false,
        liveEditSchemaType: false,
        ready: true,
        transactionSyncLock: null,
        release: undefined,
        scopeId: undefined,
      },
    })

    render(<DocumentPanelHeader menuItems={[]} />, {wrapper})

    expect(await screen.findByTestId('document-header-title')).toBeInTheDocument()
    expect(queryToolbars()).toHaveLength(0)
  })

  describe('presence', () => {
    function presenceOn(documentId: string, userId: string): DocumentPresence {
      return {
        user: {id: userId, displayName: userId},
        path: [],
        sessionId: `session-${userId}`,
        documentId,
        lastActiveAt: '2026-11-17T10:00:00.000Z',
      }
    }

    it('shows the people on the version the pane displays', async () => {
      documentPresence.current = [
        presenceOn('drafts.doc-1', 'ada'),
        presenceOn('versions.rSpring.doc-1', 'linus'),
      ]

      await mountHeader()

      expect(screen.getByTestId('presence-users').textContent).toBe('ada')
    })

    it('leaves out the people on other versions of the document', async () => {
      mockUseDocumentPane.mockReturnValue({
        ...documentPaneValue(),
        value: {_id: 'versions.rSpring.doc-1', _type: 'article'},
      })
      documentPresence.current = [
        presenceOn('drafts.doc-1', 'ada'),
        presenceOn('doc-1', 'grace'),
        presenceOn('versions.rOther.doc-1', 'linus'),
      ]

      await mountHeader()

      expect(screen.queryByTestId('document-level-presence')).toBeNull()
    })
  })
})
