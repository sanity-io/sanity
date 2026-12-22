import {act, fireEvent, render, screen} from '@testing-library/react'
import {type KeyboardEventHandler, type ReactNode, useSyncExternalStore} from 'react'
import {defineDocumentInspector, defineType, isObjectSchemaType} from 'sanity'
import {afterEach, beforeAll, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {createSchema} from '../../../../../core/schema/createSchema'
import {usePaneLayout} from '../../../../components/pane/usePaneLayout'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureUsEnglishLocaleBundle} from '../../../../i18n'
import {type PaneMenuItem} from '../../../../types'
import {useStructureTool} from '../../../../useStructureTool'
import {INSPECT_ACTION_PREFIX} from '../../constants'
import {type DocumentPaneContextValue} from '../../DocumentPaneContext'
import {useDocumentPane} from '../../useDocumentPane'
import {DocumentLayout} from '../DocumentLayout'

vi.mock('../../useDocumentPane')
vi.mock('../../../../components/pane/usePaneLayout')
vi.mock('../../../../components/paneRouter/usePaneRouter')
vi.mock('../../../../useStructureTool')

vi.mock('../../../../../core/diffView/hooks/useCompareVersionsMenuItem', () => ({
  useCompareVersionsMenuItem: () => null,
}))

/** How many times the layout below the actions provider rendered. */
const layoutRenders = vi.hoisted(() => ({count: 0}))

vi.mock('../../../../../document-editor/actions/DocumentActionsProvider', () => ({
  DocumentActionsProvider: ({children}: {children: ReactNode}) => {
    layoutRenders.count += 1
    return children
  },
}))

vi.mock('../../../../../document-editor/actions/keyboardShortcuts/DocumentActionShortcuts', () => ({
  DocumentActionShortcuts: ({
    children,
    onKeyUp,
  }: {
    children: ReactNode
    onKeyUp: KeyboardEventHandler<HTMLDivElement>
  }) => (
    <div data-testid="document-pane" onKeyUp={onKeyUp}>
      {children}
    </div>
  ),
}))

vi.mock('../../../../../document-editor/header/DocumentPanelHeader', () => ({
  DocumentPanelHeader: ({menuItems}: {menuItems: PaneMenuItem[]}) => (
    <ul data-testid="menu-items">
      {menuItems.map((item) => (
        <li key={String(item.action)} data-action={String(item.action)}>
          {item.title}
          {item.shortcut ? ` (${item.shortcut})` : ''}
        </li>
      ))}
    </ul>
  ),
}))

vi.mock('../../documentPanel/DocumentPanel', () => ({DocumentPanel: () => null}))
vi.mock('../../DocumentOperationResults', () => ({DocumentOperationResults: () => null}))
vi.mock('../../../../../core/changeIndicators/overlay/ChangeConnectorRoot', () => ({
  ChangeConnectorRoot: ({children}: {children: ReactNode}) => children,
}))

const schema = createSchema({
  name: 'test',
  types: [
    defineType({
      name: 'article',
      type: 'document',
      fields: [{name: 'title', type: 'string'}],
    }),
  ],
})
const articleType = (() => {
  const type = schema.get('article')
  if (!isObjectSchemaType(type)) throw new Error('The article type should be an object type')
  return type
})()

// Typed as a partial so every field below is checked against the real context, without
// having to build the fields the layout never reads.
const mockUseDocumentPane = useDocumentPane as Mock<() => Partial<DocumentPaneContextValue>>
const mockUsePaneLayout = usePaneLayout as Mock<typeof usePaneLayout>
const mockUsePaneRouter = usePaneRouter as Mock<typeof usePaneRouter>
const mockUseStructureTool = useStructureTool as Mock<typeof useStructureTool>

function NoopInspector() {
  return null
}

function documentPaneValue(
  inspectors: DocumentPaneContextValue['inspectors'],
): Partial<DocumentPaneContextValue> {
  return {
    changesOpen: false,
    documentId: 'doc-1',
    documentType: 'article',
    editState: null,
    fieldActions: [],
    focusPath: [],
    inspector: null,
    inspectors,
    onFocus: vi.fn(),
    onHistoryOpen: vi.fn(),
    onMenuAction: vi.fn(),
    onPathOpen: vi.fn(),
    paneKey: 'pane-1',
    schemaType: articleType,
    value: {_id: 'drafts.doc-1', _type: 'article'},
    isInitialValueLoading: false,
    ready: true,
    previewUrl: null,
  }
}

function menuItem(inspectorName: string) {
  return screen
    .getByTestId('menu-items')
    .querySelector(`[data-action="${INSPECT_ACTION_PREFIX}${inspectorName}"]`)
}

let wrapper: React.ComponentType<{children: React.ReactNode}>

beforeAll(async () => {
  wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
})

describe('DocumentLayout inspector menu items', () => {
  beforeEach(() => {
    layoutRenders.count = 0
    mockUsePaneLayout.mockReturnValue({collapsed: false} as ReturnType<typeof usePaneLayout>)
    mockUsePaneRouter.mockReturnValue({params: {}} as ReturnType<typeof usePaneRouter>)
    mockUseStructureTool.mockReturnValue({
      features: {
        backButton: false,
        resizablePanes: false,
        reviewChanges: false,
        splitPanes: false,
        splitViews: false,
      },
    } as ReturnType<typeof useStructureTool>)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('gives each inspector its own menu item when an inspector before it has none', async () => {
    mockUseDocumentPane.mockReturnValue(
      documentPaneValue([
        defineDocumentInspector({name: 'without-menu-item', component: NoopInspector}),
        defineDocumentInspector({
          name: 'first',
          component: NoopInspector,
          useMenuItem: () => ({title: 'First inspector', hotkeys: ['Ctrl', 'Alt', 'F']}),
        }),
        defineDocumentInspector({
          name: 'second',
          component: NoopInspector,
          useMenuItem: () => ({title: 'Second inspector'}),
        }),
      ]),
    )

    render(<DocumentLayout />, {wrapper})

    expect(await screen.findByText('First inspector (Ctrl+Alt+F)')).toBeInTheDocument()
    expect(menuItem('first')).toHaveTextContent('First inspector (Ctrl+Alt+F)')
    expect(menuItem('second')).toHaveTextContent('Second inspector')
    expect(menuItem('without-menu-item')).toBeNull()
  })

  it('updates an inspector menu item without rendering the rest of the layout again', async () => {
    let title = 'Title 0'
    const listeners = new Set<() => void>()
    const setTitle = (next: string) => {
      title = next
      for (const listener of listeners) listener()
    }
    const subscribe = (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    }

    mockUseDocumentPane.mockReturnValue(
      documentPaneValue([
        defineDocumentInspector({
          name: 'changing',
          component: NoopInspector,
          useMenuItem: () => ({title: useSyncExternalStore(subscribe, () => title)}),
        }),
      ]),
    )

    render(<DocumentLayout />, {wrapper})
    expect(await screen.findByText('Title 0')).toBeInTheDocument()

    const rendersBefore = layoutRenders.count
    act(() => setTitle('Title 1'))
    act(() => setTitle('Title 2'))

    expect(menuItem('changing')).toHaveTextContent('Title 2')
    expect(layoutRenders.count).toBe(rendersBefore)
  })

  it('runs the menu action of an inspector hotkey pressed in the pane', async () => {
    const paneValue = documentPaneValue([
      defineDocumentInspector({
        name: 'first',
        component: NoopInspector,
        useMenuItem: () => ({title: 'First inspector', hotkeys: ['Ctrl', 'Alt', 'F']}),
      }),
    ])
    mockUseDocumentPane.mockReturnValue(paneValue)

    render(<DocumentLayout />, {wrapper})
    await screen.findByText('First inspector (Ctrl+Alt+F)')

    // oxlint-disable-next-line testing-library/prefer-user-event -- the hotkey matcher reads `keyCode`, which user-event leaves at 0
    fireEvent.keyUp(screen.getByTestId('document-pane'), {
      key: 'f',
      keyCode: 70,
      ctrlKey: true,
      altKey: true,
    })

    expect(paneValue.onMenuAction).toHaveBeenCalledWith(
      expect.objectContaining({action: `${INSPECT_ACTION_PREFIX}first`}),
    )
  })
})
