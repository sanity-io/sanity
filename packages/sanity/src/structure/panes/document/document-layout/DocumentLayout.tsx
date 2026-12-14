import {DialogProvider, type DialogProviderProps, useElementSize} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {isHotkey} from 'is-hotkey-esm'
import {type ComponentProps, useCallback, useMemo, useState} from 'react'
import {
  type DocumentFieldActionNode,
  type DocumentInspectorMenuItem,
  type Path,
  useWorkspace,
} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'
import {Flex} from 'ui5'

import {ChangeConnectorRoot} from '../../../../core/changeIndicators/overlay/ChangeConnectorRoot'
import {useZIndex} from '../../../../core/components/zOffsets/useZIndex'
import {GetFormValueProvider} from '../../../../core/form/contexts/GetFormValue'
import {FieldActionsProvider} from '../../../../core/form/field/actions/FieldActionsProvider'
import {FieldActionsResolver} from '../../../../core/form/field/actions/FieldActionsResolver'
import {useDocumentIdStack} from '../../../../core/hooks/useDocumentIdStack'
import {useGlobalCopyPasteElementHandler} from '../../../../core/hooks/useGlobalCopyPasteElementHandler'
import {specificity} from '../../../../kit/specificity.stylex'
import {Pane} from '../../../components/pane/Pane'
import {usePaneLayout} from '../../../components/pane/usePaneLayout'
import {usePaneRouter} from '../../../components/paneRouter/usePaneRouter'
import {DocumentActionsProvider} from '../../../DocumentActionsProvider'
import {structureLocaleNamespace} from '../../../i18n'
import {useStructureTool} from '../../../useStructureTool'
import {
  DOCUMENT_INSPECTOR_MIN_WIDTH,
  DOCUMENT_PANEL_INITIAL_MIN_WIDTH,
  DOCUMENT_PANEL_MIN_WIDTH,
} from '../constants'
import {DocumentInspectorMenuItemsResolver} from '../DocumentInspectorMenuItemsResolver'
import {DocumentOperationResults} from '../DocumentOperationResults'
import {DocumentPanel} from '../documentPanel/DocumentPanel'
import {DocumentPanelHeader} from '../documentPanel/header/DocumentPanelHeader'
import {DocumentActionShortcuts} from '../keyboardShortcuts/DocumentActionShortcuts'
import {getMenuItems} from '../menuItems'
import {useCompareVersionsDocuments} from '../useCompareVersionsDocuments'
import {useDocumentPane} from '../useDocumentPane'
import {DocumentLayoutError} from './DocumentLayoutError'
import {DocumentLayoutFooter} from './DocumentLayoutFooter'

const styles = stylex.create({
  changeConnectorRoot: {
    flexGrow: {default: null, [specificity.outrank]: 1},
    flexShrink: {default: null, [specificity.outrank]: 1},
    flexBasis: {default: null, [specificity.outrank]: '0%'},
    display: {default: null, [specificity.outrank]: 'flex'},
    flexDirection: {default: null, [specificity.outrank]: 'column'},
    minHeight: {default: null, [specificity.outrank]: 0},
    minWidth: {default: null, [specificity.outrank]: 0},
  },
})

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

  return (
    <ChangeConnectorRoot
      {...restProps}
      className={clsx(stylex.props(styles.changeConnectorRoot).className, className)}
    />
  )
}

export function DocumentLayout() {
  const {
    changesOpen,
    displayed,
    documentId,
    documentType,
    editState,
    fieldActions,
    focusPath,
    inspectOpen,
    inspector,
    inspectors,
    onFocus,
    onHistoryOpen,
    onMenuAction,
    onPathOpen,
    paneKey,
    schemaType,
    value,
    isInitialValueLoading,
    ready,
    previewUrl,
  } = useDocumentPane()
  const {stickyParams} = useRouter()
  const {params: paneParams} = usePaneRouter()
  const {features} = useStructureTool()
  const {t} = useTranslation(structureLocaleNamespace)
  const {collapsed: layoutCollapsed} = usePaneLayout()

  const zOffsets = useZIndex()

  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)
  const [footerElement, setFooterElement] = useState<HTMLDivElement | null>(null)
  const [headerElement, setHeaderElement] = useState<HTMLDivElement | null>(null)

  const [actionsBoxElement, setActionsBoxElement] = useState<HTMLDivElement | null>(null)
  const [documentPanelPortalElement, setDocumentPanelPortalElement] = useState<HTMLElement | null>(
    null,
  )

  useGlobalCopyPasteElementHandler({
    element: rootElement,
    focusPath,
    value,
  })

  const [inspectorMenuItems, setInspectorMenuItems] = useState<DocumentInspectorMenuItem[]>([])
  const [rootFieldActionNodes, setRootFieldActionNodes] = useState<DocumentFieldActionNode[]>([])

  const footerSize = useElementSize(footerElement)
  const headerSize = useElementSize(headerElement)
  const footerHeight = footerSize?.border.height
  const headerHeight = headerSize?.border.height
  const currentMinWidth =
    DOCUMENT_PANEL_INITIAL_MIN_WIDTH + (inspector ? DOCUMENT_INSPECTOR_MIN_WIDTH : 0)
  const minWidth = DOCUMENT_PANEL_MIN_WIDTH + (inspector ? DOCUMENT_INSPECTOR_MIN_WIDTH : 0)

  const currentInspector = useMemo(
    () => inspectors?.find((i) => i.name === inspector?.name),
    [inspectors, inspector?.name],
  )

  const compareVersionsDocuments = useCompareVersionsDocuments({displayed, documentId, editState})
  // With Variants on, the comparison can open on the displayed version alone: the inventory's picker
  // fills the other side. Without Variants, Studio keeps main's behaviour.
  const workspaceBeta = useWorkspace().beta
  const compareWithoutPrevious =
    Boolean(workspaceBeta?.variants?.enabled) &&
    workspaceBeta?.documentGroupInventory?.enabled === true

  const hasValue = Boolean(value)

  const menuItems = useMemo(
    () =>
      getMenuItems({
        currentInspector,
        features,
        hasValue,
        inspectorMenuItems,
        inspectors,
        previewUrl,
        compareVersionsDocuments,
        t,
        displayInlineChanges: stickyParams.displayInlineChanges === 'true',
        compareWithoutPrevious,
      }),
    [
      compareWithoutPrevious,
      currentInspector,
      compareVersionsDocuments,
      features,
      hasValue,
      inspectorMenuItems,
      inspectors,
      previewUrl,
      t,
      stickyParams.displayInlineChanges,
    ],
  )

  const handleKeyUp = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      for (const item of menuItems) {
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
    [onMenuAction, menuItems],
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
      <DocumentLayoutError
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
      {inspectors.length > 0 && (
        <DocumentInspectorMenuItemsResolver
          documentId={documentId}
          documentType={documentType}
          inspectors={inspectors}
          onMenuItems={setInspectorMenuItems}
        />
      )}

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
            <DocumentPanelHeader ref={setHeaderElement} menuItems={menuItems} />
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
                  <DocumentPanel
                    footerHeight={footerHeight || null}
                    headerHeight={headerHeight || null}
                    isInspectOpen={inspectOpen}
                    rootElement={rootElement}
                    setDocumentPanelPortalElement={setDocumentPanelPortalElement}
                    footer={
                      <DocumentLayoutFooter
                        documentPanelPortalElement={documentPanelPortalElement}
                        setFooterElement={setFooterElement}
                        setActionsBoxElement={setActionsBoxElement}
                      />
                    }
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
