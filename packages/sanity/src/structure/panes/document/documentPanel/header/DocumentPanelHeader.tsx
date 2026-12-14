import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {CloseIcon} from '@sanity/icons/Close'
import {CollapseIcon} from '@sanity/icons/Collapse'
import {ExpandIcon} from '@sanity/icons/Expand'
import {SplitVerticalIcon} from '@sanity/icons/SplitVertical'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {
  memo,
  useCallback,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
  type RefAttributes,
} from 'react'
import {type DocumentActionDescription, useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../../core/astryx'
import {useZIndex} from '../../../../../core/components/zOffsets/useZIndex'
import {useFieldActions} from '../../../../../core/form/field/actions/useFieldActions'
import {FieldPresenceInner} from '../../../../../core/presence/FieldPresence'
import {useDocumentPresence} from '../../../../../core/store/presence/useDocumentPresence'
import {Button} from '../../../../../ui-components/button/Button'
import {TooltipDelayGroupProvider} from '../../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {PaneContextMenuButton} from '../../../../components/pane/PaneContextMenuButton'
import {PaneHeader} from '../../../../components/pane/PaneHeader'
import {PaneHeaderActionButton} from '../../../../components/pane/PaneHeaderActionButton'
import {type _PaneMenuNode} from '../../../../components/pane/types'
import {usePane} from '../../../../components/pane/usePane'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {
  RenderActionCollectionState,
  type ResolvedAction,
} from '../../../../components/RenderActionCollectionState'
import {useHistoryRestoreAction} from '../../../../documentActions/HistoryRestoreAction'
import {structureLocaleNamespace} from '../../../../i18n'
import {isMenuNodeButton, isNotMenuNodeButton, resolveMenuNodes} from '../../../../menuNodes'
import {useResolvedPanesList} from '../../../../structureResolvers/useResolvedPanesList'
import {type PaneMenuItem} from '../../../../types'
import {useStructureTool} from '../../../../useStructureTool'
import {isDocumentLoading} from '../../isDocumentLoading'
import {ActionDialogWrapper, ActionMenuListItem} from '../../statusBar/ActionMenuButton'
import {useDocumentPane} from '../../useDocumentPane'
import {DocumentPaneCollapsed, DocumentPaneMaximized} from './__telemetry__/focus.telemetry'
import {CopyDocumentActions} from './CopyDocumentActions'
import {DocumentHeaderTitle} from './DocumentHeaderTitle'
import {DocumentPanelNavigation} from './DocumentPanelNavigation/DocumentPanelNavigation'
import {getHeaderPresence} from './getHeaderPresence'
import {useChipScrollPosition} from './hook/useChipScrollPosition'
import {DocumentPerspectiveList} from './perspective/DocumentPerspectiveList'

export interface DocumentPanelHeaderProps {
  menuItems: PaneMenuItem[]
}

const styles = stylex.create({
  toolbar: {
    lineHeight: 0,
    position: 'relative',
  },
  scroller: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
  },
  scrollerGradient: {
    '::after': {
      backgroundImage: 'linear-gradient(to right, transparent, var(--card-bg-color))',
      bottom: 0,
      content: '""',
      display: 'block',
      pointerEvents: 'none',
      position: 'absolute',
      right: 0,
      top: 0,
      width: 150,
    },
  },
  // scrollbar-width is not inherited, so it has to be set on the element that scrolls
  scrollArea: {
    'flexBasis': '0%',
    'flexGrow': 1,
    'scrollbarWidth': 'none',
    '::-webkit-scrollbar': {
      height: 0,
      width: 0,
    },
  },
  scrollAreaShrink: {
    minWidth: 0,
  },
  actions: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  presence: {
    marginInlineEnd: primitives['--sanity-space-2'],
  },
})

export const DocumentPanelHeader = memo(function DocumentPanelHeader(
  _props: DocumentPanelHeaderProps & RefAttributes<HTMLDivElement>,
) {
  const {ref, menuItems} = _props
  const {
    editState,
    onMenuAction,
    onPaneClose,
    onPaneSplit,
    onSetMaximizedPane,
    menuItemGroups,
    schemaType,

    views,
    unstable_languageFilter,
    documentId,
    value,
  } = useDocumentPane()
  const {features} = useStructureTool()
  const {beta} = useWorkspace()
  const {index, BackLink, hasGroupSiblings} = usePaneRouter()
  const {maximizedPane} = useResolvedPanesList()
  const {actions: fieldActions} = useFieldActions()
  const [referenceElement, setReferenceElement] = useState<HTMLElement | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const showGradient = useChipScrollPosition(scrollContainerRef)
  const telemetry = useTelemetry()
  const zIndex = useZIndex()
  const paneHeaderZIndex = Array.isArray(zIndex.paneHeader)
    ? zIndex.paneHeader[1]
    : zIndex.paneHeader

  const menuNodes = useMemo(
    () => resolveMenuNodes({actionHandler: onMenuAction, fieldActions, menuItems, menuItemGroups}),
    [onMenuAction, fieldActions, menuItemGroups, menuItems],
  )

  const menuButtonNodes = useMemo(() => menuNodes.filter(isMenuNodeButton), [menuNodes])
  const contextMenuNodes = useMemo(() => menuNodes.filter(isNotMenuNodeButton), [menuNodes])
  const hasDocumentGroupInventory = beta?.documentGroupInventory?.enabled === true

  const {collapsed, isLast} = usePane()
  // Prevent focus if this is the last (non-collapsed) pane.
  const tabIndex = isLast && !collapsed ? -1 : 0

  // there are three kinds of buttons possible:
  //
  // 1. split pane - creates a new split pane
  // 2. close split pane — closes the current split pane
  // 3. close pane group — closes the current pane group

  // show the split pane button if they're enabled and there is more than one
  // view available to use to create a split view
  const showSplitPaneButton = features.splitViews && onPaneSplit && views.length > 1

  // show the split pane button close button if the split button is showing
  // and there is more than one split pane open (aka has-siblings)
  const showSplitPaneCloseButton = showSplitPaneButton && hasGroupSiblings

  // show the back button if both the feature is enabled and the current pane
  // is not the first
  const showBackButton = features.backButton && index > 0

  // show the pane group close button if the `showSplitPaneCloseButton` is
  // _not_ showing (the split pane button replaces the group close button)
  // and if the back button is not showing (the back button and the close
  // button do the same thing and shouldn't be shown at the same time)
  // and if a BackLink component was provided
  const showPaneGroupCloseButton = !showSplitPaneCloseButton && !showBackButton && !!BackLink

  const {t} = useTranslation(structureLocaleNamespace)
  const presence = useDocumentPresence(documentId)
  // Only the people on the version this pane displays, not on any version of the document.
  const documentLevelPresence = useMemo(
    () => getHeaderPresence(presence, value._id),
    [presence, value._id],
  )

  const isMaximizedPane = useMemo(() => {
    return (
      maximizedPane?.pane &&
      typeof maximizedPane.pane === 'object' &&
      maximizedPane.pane.type === 'document' &&
      maximizedPane.pane.options.id === documentId
    )
  }, [maximizedPane, documentId])

  const handleFocusPane = useCallback(() => {
    onSetMaximizedPane?.()

    if (isMaximizedPane) {
      telemetry.log(DocumentPaneCollapsed)
    } else {
      telemetry.log(DocumentPaneMaximized)
    }
  }, [onSetMaximizedPane, isMaximizedPane, telemetry])

  const title = useMemo(() => <DocumentHeaderTitle />, [])
  const backButton = useMemo(
    () =>
      showBackButton && (
        <Button
          as={BackLink}
          data-as="a"
          icon={ArrowLeftIcon}
          mode="bleed"
          tooltipProps={{content: t('pane-header.back-button.text')}}
        />
      ),
    [BackLink, showBackButton, t],
  )

  return (
    <TooltipDelayGroupProvider>
      {collapsed ? (
        <PaneHeader
          border
          ref={ref}
          loading={isDocumentLoading(editState)}
          title={title}
          tabIndex={tabIndex}
          backButton={backButton}
        />
      ) : (
        <StudioCard
          // Stable CSS hook for hiding the toolbar. Public contract: do not rename or remove.
          data-sanity-document-toolbar=""
          hidden={collapsed}
          style={{zIndex: paneHeaderZIndex}}
          xstyle={styles.toolbar}
          borderBottom
        >
          <HStack gap={3} paddingBlock={3} justify="between" align="center">
            {
              // Variants switch the inventory on today; checking both keeps the navigation for variants if
              // that coupling is ever removed.
              beta?.variants?.enabled === true || hasDocumentGroupInventory ? (
                <StudioCard xstyle={[styles.scroller, showGradient && styles.scrollerGradient]}>
                  <HStack
                    align="center"
                    isScrollable
                    paddingInline={3}
                    data-testid="document-panel-navigation"
                    ref={scrollContainerRef}
                    xstyle={[styles.scrollArea, styles.scrollAreaShrink]}
                  >
                    <DocumentPanelNavigation />
                  </HStack>
                </StudioCard>
              ) : (
                <StudioCard xstyle={[styles.scroller, showGradient && styles.scrollerGradient]}>
                  <HStack
                    gap={1}
                    isScrollable
                    paddingInline={3}
                    data-testid="document-perspective-list"
                    ref={scrollContainerRef}
                    xstyle={styles.scrollArea}
                  >
                    <DocumentPerspectiveList />
                  </HStack>
                </StudioCard>
              )
            }

            <VStack paddingInlineEnd={3} xstyle={styles.actions}>
              <HStack align="center" gap={1}>
                {documentLevelPresence.length > 0 && (
                  <div data-testid="document-level-presence" {...stylex.props(styles.presence)}>
                    <FieldPresenceInner presence={documentLevelPresence} stack />
                  </div>
                )}
                {unstable_languageFilter.length > 0 && (
                  <>
                    {unstable_languageFilter.map((LanguageFilterComponent, idx) => {
                      return (
                        <LanguageFilterComponent
                          key={`language-filter-${idx}`}
                          schemaType={schemaType}
                        />
                      )
                    })}
                  </>
                )}

                <CopyDocumentActions />
                {menuButtonNodes.map((item) => (
                  <PaneHeaderActionButton key={item.key} node={item} />
                ))}
                {editState && (
                  <RenderActionCollectionState group="paneActions">
                    {({states}) => (
                      <DocumentPanelHeaderActionDialogDeferred
                        contextMenuNodes={contextMenuNodes}
                        setReferenceElement={setReferenceElement}
                        referenceElement={referenceElement}
                        states={states}
                      />
                    )}
                  </RenderActionCollectionState>
                )}

                {showSplitPaneButton && (
                  <Button
                    key="split-pane-button"
                    aria-label={t('buttons.split-pane-button.aria-label')}
                    icon={SplitVerticalIcon}
                    mode="bleed"
                    onClick={onPaneSplit}
                    tooltipProps={{content: t('buttons.split-pane-button.tooltip')}}
                  />
                )}

                {onSetMaximizedPane && (
                  <Button
                    key="focus-pane-button"
                    aria-label={
                      isMaximizedPane
                        ? t('buttons.focus-pane-button.aria-label.collapse')
                        : t('buttons.focus-pane-button.aria-label.focus')
                    }
                    icon={isMaximizedPane ? CollapseIcon : ExpandIcon}
                    mode="bleed"
                    onClick={handleFocusPane}
                    tooltipProps={{
                      content: isMaximizedPane
                        ? t('buttons.focus-pane-button.tooltip.collapse')
                        : t('buttons.focus-pane-button.tooltip.focus'),
                    }}
                    data-testid={
                      isMaximizedPane ? 'focus-pane-button-collapse' : 'focus-pane-button-focus'
                    }
                  />
                )}

                {showSplitPaneCloseButton && (
                  <Button
                    key="close-view-button"
                    icon={CloseIcon}
                    mode="bleed"
                    onClick={onPaneClose}
                    tooltipProps={{content: t('buttons.split-pane-close-button.title')}}
                  />
                )}

                {showPaneGroupCloseButton && (
                  <Button
                    key="close-view-button"
                    icon={CloseIcon}
                    mode="bleed"
                    tooltipProps={{content: t('buttons.split-pane-close-group-button.title')}}
                    as={BackLink}
                  />
                )}
              </HStack>
            </VStack>
          </HStack>
        </StudioCard>
      )}
    </TooltipDelayGroupProvider>
  )
})

const DocumentPanelHeaderActionDialogDeferred = memo(
  function DocumentPanelHeaderActionDialogDeferred(props: {
    states: ResolvedAction[]
    setReferenceElement: React.Dispatch<React.SetStateAction<HTMLElement | null>>
    referenceElement: HTMLElement | null
    contextMenuNodes: _PaneMenuNode[]
  }) {
    const {setReferenceElement, referenceElement, contextMenuNodes} = props
    /**
     * The purpose of this component is to allow deferring the rendering of document action hook states if the main thread becomes very busy.
     * The `useDeferredValue` doesn't have an effect unless it's used to delay rendering a component that has `React.memo` to prevent unnecessary re-renders.
     */
    const states = useDeferredValue(props.states)

    return (
      <DocumentPanelHeaderActionDialog
        setReferenceElement={setReferenceElement}
        referenceElement={referenceElement}
        contextMenuNodes={contextMenuNodes}
        // The restore action has a dedicated place in the UI; it's only visible when the user is
        // viewing a different document revision. It must be omitted from this collection.
        states={states.filter((state) =>
          state.action ? state.action !== useHistoryRestoreAction.action : true,
        )}
      />
    )
  },
)

const DocumentPanelHeaderActionDialog = memo(function DocumentPanelHeaderActionDialog(props: {
  states: DocumentActionDescription[]
  setReferenceElement: React.Dispatch<React.SetStateAction<HTMLElement | null>>
  referenceElement: HTMLElement | null
  contextMenuNodes: _PaneMenuNode[]
}) {
  const {states, setReferenceElement, contextMenuNodes, referenceElement} = props

  const renderActionDialog = useCallback<
    ({handleAction}: {handleAction: (idx: number) => void}) => React.ReactNode
  >(
    ({handleAction}) => (
      <div ref={setReferenceElement}>
        <PaneContextMenuButton
          key="context-menu"
          nodes={contextMenuNodes}
          actionsNodes={
            states.length > 0
              ? states.map((actionState, actionIndex) => (
                  <ActionMenuListItem
                    key={actionState.label}
                    actionState={actionState}
                    disabled={Boolean(actionState.disabled)}
                    index={actionIndex}
                    onAction={handleAction}
                  />
                ))
              : undefined
          }
        />
      </div>
    ),
    [contextMenuNodes, setReferenceElement, states],
  )

  return (
    <ActionDialogWrapper actionStates={states} referenceElement={referenceElement}>
      {renderActionDialog}
    </ActionDialogWrapper>
  )
})
