import {DialogProvider, type DialogProviderProps, useElementSize} from '@sanity/ui'
import {clsx} from 'clsx'
import {isHotkey} from 'is-hotkey-esm'
import {type ComponentProps, useCallback, useRef, useState} from 'react'
import {type DocumentFieldActionNode, type Path} from 'sanity'
import {Flex} from 'ui5'

import {ChangeConnectorRoot} from '../../core/changeIndicators/overlay/ChangeConnectorRoot'
import {useZIndex} from '../../core/components/zOffsets/useZIndex'
import {GetFormValueProvider} from '../../core/form/contexts/GetFormValue'
import {FieldActionsProvider} from '../../core/form/field/actions/FieldActionsProvider'
import {FieldActionsResolver} from '../../core/form/field/actions/FieldActionsResolver'
import {useGlobalCopyPasteElementHandler} from '../../core/hooks/useGlobalCopyPasteElementHandler'
import {DocumentActionsProvider} from '../actions/DocumentActionsProvider'
import {DocumentActionShortcuts} from '../actions/keyboardShortcuts/DocumentActionShortcuts'
import {DocumentEditorBody} from '../body/DocumentEditorBody'
import {
  DOCUMENT_INSPECTOR_MIN_WIDTH,
  DOCUMENT_PANEL_INITIAL_MIN_WIDTH,
  DOCUMENT_PANEL_MIN_WIDTH,
} from '../constants'
import {useDocumentEditor} from '../hooks/useDocumentEditor'
import {usePaneRouter} from '../hooks/usePaneRouter'
import {usePaneLayoutState} from '../hooks/usePaneState'
import {type PaneMenuItem} from '../paneMenuNodes'
import {changeConnectorRoot} from './DocumentEditorLayout.css'
import {DocumentEditorLayoutError} from './DocumentEditorLayoutError'
import {DocumentEditorLayoutHeader} from './DocumentEditorLayoutHeader'
import {DocumentOperationResults} from './DocumentOperationResults'

const EMPTY_ARRAY: [] = []

const DIALOG_PROVIDER_POSITION: DialogProviderProps['position'] = [
  // We use the `position: fixed` for dialogs on narrower screens (first two media breakpoints).
  'fixed',
  'fixed',
  // And we use the `position: absolute` strategy (within panes) on wide screens.
  'absolute',
]

function StyledChangeConnectorRoot(props: ComponentProps<typeof ChangeConnectorRoot>) {
  const {className, ...restProps} = props

  return <ChangeConnectorRoot {...restProps} className={clsx(changeConnectorRoot, className)} />
}

/**
 * The default document layout: the pane with the header, the body and the document's actions.
 * The `document.components.layout` middleware wraps it, see `useDocumentEditorLayoutComponent`.
 */
export function DocumentEditorLayout() {
  const {
    changesOpen,
    documentId,
    documentType,
    fieldActions,
    focusPath,
    host,
    inspector,
    onFocus,
    onHistoryOpen,
    onMenuAction,
    onPathOpen,
    paneKey,
    schemaType,
    value,
    isInitialValueLoading,
    ready,
  } = useDocumentEditor()
  const {params: paneParams} = usePaneRouter()
  const {collapsed: layoutCollapsed} = usePaneLayoutState()
  const {Pane} = host.components

  const zOffsets = useZIndex()

  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)
  const [headerElement, setHeaderElement] = useState<HTMLDivElement | null>(null)

  const [actionsBoxElement, setActionsBoxElement] = useState<HTMLDivElement | null>(null)

  useGlobalCopyPasteElementHandler({
    element: rootElement,
    focusPath,
    value,
  })

  const menuItemsRef = useRef<PaneMenuItem[]>([])
  const [rootFieldActionNodes, setRootFieldActionNodes] = useState<DocumentFieldActionNode[]>([])

  const headerSize = useElementSize(headerElement)
  const headerHeight = headerSize?.border.height
  const currentMinWidth =
    DOCUMENT_PANEL_INITIAL_MIN_WIDTH + (inspector ? DOCUMENT_INSPECTOR_MIN_WIDTH : 0)
  const minWidth = DOCUMENT_PANEL_MIN_WIDTH + (inspector ? DOCUMENT_INSPECTOR_MIN_WIDTH : 0)

  const handleKeyUp = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      for (const item of menuItemsRef.current) {
        if (item.shortcut) {
          if (isHotkey(item.shortcut, event)) {
            event.preventDefault()
            event.stopPropagation()
            onMenuAction(item)
            return
          }
        }
      }
    },
    [onMenuAction],
  )

  const onConnectorSetFocus = useCallback(
    (path: Path) => {
      onPathOpen(path)
      onFocus(path)
    },
    [onPathOpen, onFocus],
  )

  // Wrapped so the change-bar's onClick MouseEvent isn't passed through as the telemetry path.
  const handleOpenReviewChanges = useCallback(
    () => onHistoryOpen('change_indicator'),
    [onHistoryOpen],
  )

  if (!schemaType) {
    return (
      <DocumentEditorLayoutError
        currentMinWidth={currentMinWidth}
        documentType={documentType}
        minWidth={minWidth}
        paneKey={paneKey}
        value={value}
      />
    )
  }

  return (
    <GetFormValueProvider value={value}>
      {fieldActions.length > 0 && schemaType && (
        <FieldActionsResolver
          actions={fieldActions}
          documentId={documentId}
          documentType={documentType}
          onActions={setRootFieldActionNodes}
          path={EMPTY_ARRAY}
          schemaType={schemaType}
        />
      )}

      <DocumentActionsProvider>
        <FieldActionsProvider actions={rootFieldActionNodes} path={EMPTY_ARRAY}>
          <DocumentActionShortcuts
            actionsBoxElement={actionsBoxElement}
            as={Pane}
            currentMinWidth={currentMinWidth}
            data-testid="document-pane"
            flex={2.5}
            id={paneKey}
            minWidth={minWidth}
            onKeyUp={handleKeyUp}
            rootRef={setRootElement}
          >
            <DocumentEditorLayoutHeader ref={setHeaderElement} menuItemsRef={menuItemsRef} />
            <DialogProvider position={DIALOG_PROVIDER_POSITION} zOffset={zOffsets.paneDialog}>
              <Flex
                flexDirection="column"
                flexBasis="0%"
                flexGrow={1}
                height={layoutCollapsed ? undefined : '100%'}
              >
                <StyledChangeConnectorRoot
                  data-testid="change-connector-root"
                  isReviewChangesOpen={changesOpen && paneParams?.changesInspectorTab === 'review'}
                  onOpenReviewChanges={handleOpenReviewChanges}
                  onSetFocus={onConnectorSetFocus}
                >
                  <DocumentEditorBody
                    headerHeight={headerHeight || null}
                    rootElement={rootElement}
                    setActionsBoxElement={setActionsBoxElement}
                  />
                </StyledChangeConnectorRoot>
              </Flex>
            </DialogProvider>
            <DocumentOperationResults />
          </DocumentActionShortcuts>
        </FieldActionsProvider>
      </DocumentActionsProvider>
    </GetFormValueProvider>
  )
}
