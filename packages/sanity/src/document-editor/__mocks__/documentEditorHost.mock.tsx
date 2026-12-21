import {DocumentBannerProvider} from '../banners/DocumentBannerProvider'
import {usePaneState} from '../hooks/usePaneState'
import {
  type DocumentEditorDocumentPreviewProps,
  type DocumentEditorHost,
  type DocumentEditorPaneContentProps,
  type DocumentEditorPaneFooterProps,
  type DocumentEditorPaneHeaderProps,
  type DocumentEditorPaneProps,
} from '../host'
import {type _PaneMenuGroup, type _PaneMenuItem, type _PaneMenuNode} from '../paneMenuNodes'

function MockDocumentPreview({value}: DocumentEditorDocumentPreviewProps) {
  return <div data-testid="document-preview">{value._id}</div>
}

function MockMaximizedPaneTitle() {
  return <span data-testid="maximized-pane-title" />
}

function MockPane(props: DocumentEditorPaneProps) {
  const {
    children,
    currentMinWidth: _currentMinWidth,
    flex: _flex,
    minWidth: _minWidth,
    tone: _tone,
    ...rest
  } = props
  return <div {...rest}>{children}</div>
}

function MockPaneContent({children}: DocumentEditorPaneContentProps) {
  const {collapsed} = usePaneState()
  return (
    <div data-testid="pane-content" hidden={collapsed}>
      {children}
    </div>
  )
}

function MockPaneContextMenuButton({
  actionsNodes,
}: {
  nodes: _PaneMenuNode[]
  actionsNodes?: React.ReactNode
}) {
  return <div data-testid="pane-context-menu-button">{actionsNodes}</div>
}

function MockPaneFooter({ref, children}: DocumentEditorPaneFooterProps) {
  const {collapsed} = usePaneState()
  return (
    <div data-testid="pane-footer" hidden={collapsed} ref={ref}>
      {children}
    </div>
  )
}

function MockPaneHeader(props: DocumentEditorPaneHeaderProps) {
  const {ref, appendTitle, backButton, loading, tabs, title} = props
  const {collapsed} = usePaneState()
  return (
    <div data-collapsed={collapsed ? '' : undefined} data-testid="pane-header" ref={ref}>
      {backButton}
      {!loading && (
        <div>
          {title}
          {appendTitle}
        </div>
      )}
      {!collapsed && tabs}
    </div>
  )
}

function MockPaneHeaderActionButton({node}: {node: _PaneMenuItem | _PaneMenuGroup}) {
  return (
    <button data-testid={`pane-header-action-${node.key}`} type="button">
      {node.title}
    </button>
  )
}

/** Stand-ins for the host's pane shell, so editor tests render without a host tool. */
const MOCK_HOST_COMPONENTS: DocumentEditorHost['components'] = {
  DocumentBannerProvider,
  DocumentPreview: MockDocumentPreview,
  MaximizedPaneTitle: MockMaximizedPaneTitle,
  Pane: MockPane,
  PaneContent: MockPaneContent,
  PaneContextMenuButton: MockPaneContextMenuButton,
  PaneFooter: MockPaneFooter,
  PaneHeader: MockPaneHeader,
  PaneHeaderActionButton: MockPaneHeaderActionButton,
}

/** A host with Structure's default features, no maximized pane and a stand-in pane shell. */
export function mockDocumentEditorHost(
  overrides: Partial<DocumentEditorHost> = {},
): DocumentEditorHost {
  return {
    features: {
      backButton: false,
      resizablePanes: true,
      reviewChanges: true,
      splitPanes: false,
      splitViews: true,
    },
    hasMaximizedPane: false,
    isMaximizedPane: false,
    components: MOCK_HOST_COMPONENTS,
    ...overrides,
  }
}
