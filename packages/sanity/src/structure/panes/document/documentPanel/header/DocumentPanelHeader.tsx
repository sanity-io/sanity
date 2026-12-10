import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {CloseIcon} from '@sanity/icons/Close'
import {CollapseIcon} from '@sanity/icons/Collapse'
import {ExpandIcon} from '@sanity/icons/Expand'
import {SplitVerticalIcon} from '@sanity/icons/SplitVertical'
import {useTelemetry} from '@sanity/telemetry/react'
import {Card} from '@sanity/ui'
import {getTheme_v2, rgba} from '@sanity/ui/theme'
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
import {css, styled} from 'styled-components'
import {Flex, Box} from 'ui5'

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
import {useDocumentPaneSlots} from '../DocumentPaneSlots'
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

const HorizontalScroller = styled(Card)<{$showGradient: boolean}>((props) => {
  const theme = getTheme_v2(props.theme)

  return css`
    z-index: 1;
    flex: 1;
    position: relative;
    > div {
      /* scrollbar-width is not inherited, so it has to be set on the element that scrolls */
      scrollbar-width: none;
      &::-webkit-scrollbar {
        width: 0;
        height: 0;
      }
    }

    ${
      props.$showGradient &&
      css`
        &::after {
          content: '';
          display: block;
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          width: 150px;
          background: linear-gradient(to right, ${rgba(theme.color.bg, 0)}, var(--card-bg-color));
          transition: 'opacity 300ms ease-out';
          pointer-events: none;
        }
      `
    }
  `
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
  const slots = useDocumentPaneSlots({documentId, documentType: schemaType.name})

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
        <Card
          // Stable CSS hook for hiding the toolbar. Public contract: do not rename or remove.
          data-sanity-document-toolbar=""
          hidden={collapsed}
          style={{lineHeight: 0, position: 'relative', zIndex: paneHeaderZIndex}}
          borderBottom
        >
          <Flex gap={3} paddingY={3} justifyContent="space-between" alignItems="center">
            {slots?.pills ? (
              <Flex
                flexBasis="0%"
                flexGrow={1}
                alignItems="center"
                paddingX={3}
                style={{minWidth: 0}}
              >
                {slots.pills}
              </Flex>
            ) : // Variants switch the inventory on today; checking both keeps the navigation for variants if
            // that coupling is ever removed.
            beta?.variants?.enabled === true || hasDocumentGroupInventory ? (
              <HorizontalScroller $showGradient={showGradient}>
                <Flex
                  flexBasis="0%"
                  flexGrow={1}
                  alignItems="center"
                  overflow="auto"
                  paddingX={3}
                  data-testid="document-panel-navigation"
                  ref={scrollContainerRef}
                  style={{minWidth: 0}}
                >
                  <DocumentPanelNavigation />
                </Flex>
              </HorizontalScroller>
            ) : (
              <HorizontalScroller $showGradient={showGradient}>
                <Flex
                  flexBasis="0%"
                  flexGrow={1}
                  gap={1}
                  overflow="auto"
                  paddingX={3}
                  data-testid="document-perspective-list"
                  ref={scrollContainerRef}
                >
                  <DocumentPerspectiveList />
                </Flex>
              </HorizontalScroller>
            )}

            <Box flexBasis="auto" flexGrow={0} flexShrink={0} paddingRight={3}>
              <Flex alignItems="center" gap={1}>
                {documentLevelPresence.length > 0 && (
                  <Box data-testid="document-level-presence" marginRight={2}>
                    <FieldPresenceInner presence={documentLevelPresence} stack />
                  </Box>
                )}
                {slots?.headerLead}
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
              </Flex>
            </Box>
          </Flex>
        </Card>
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
