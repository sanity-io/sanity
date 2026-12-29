import {usePaneState} from '../hooks/usePaneState'
import {
  type DocumentEditorDocumentPreviewProps,
  type DocumentEditorHost,
  type DocumentEditorPaneFooterProps,
  type DocumentEditorPaneHeaderProps,
} from '../host'
import {type _PaneMenuGroup, type _PaneMenuItem, type _PaneMenuNode} from '../paneMenuNodes'

function MockDocumentPreview({value}: DocumentEditorDocumentPreviewProps) {
  return <div data-testid="document-preview">{value._id}</div>
}

function MockMaximizedPaneTitle() {
  return <span data-testid="maximized-pane-title" />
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
  DocumentPreview: MockDocumentPreview,
  MaximizedPaneTitle: MockMaximizedPaneTitle,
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
    features: {backButton: false, resizablePanes: true, reviewChanges: true, splitViews: true},
    hasMaximizedPane: false,
    isMaximizedPane: false,
    components: MOCK_HOST_COMPONENTS,
    ...overrides,
  }
}
