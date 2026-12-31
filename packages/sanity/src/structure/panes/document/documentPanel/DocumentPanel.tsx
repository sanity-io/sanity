import {BoundaryElementProvider, PortalProvider, useElementSize, usePortal} from '@sanity/ui'
import {clsx} from 'clsx'
import {type Dispatch, type SetStateAction, useEffect, useMemo, useRef, useState} from 'react'
import {Flex, Box} from 'ui5'

import {PortalBoundaryProvider} from '../../../../core/components/portalBoundary/PortalBoundaryProvider'
import {ScrollContainer} from '../../../../core/components/scroll/scrollContainer'
import {LegacyLayerProvider} from '../../../../core/components/transitional/LegacyLayerProvider'
import {VirtualizerScrollInstanceProvider} from '../../../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
import {PaneContent} from '../../../components/pane/PaneContent'
import {scrollBorderScope, scrollBorderScroller} from '../../../components/pane/scrollBorder.css'
import {usePane} from '../../../components/pane/usePane'
import {usePaneLayout} from '../../../components/pane/usePaneLayout'
import {DOCUMENT_PANEL_PORTAL_ELEMENT} from '../../../constants'
import {useStructureTool} from '../../../useStructureTool'
import {DocumentLayoutFooter} from '../document-layout/DocumentLayoutFooter'
import {DocumentInspectorPanel} from '../documentInspector/DocumentInspectorPanel'
import {useDocumentPane} from '../useDocumentPane'
import {DocumentBanner} from './banners/DocumentBanner'
import {DocumentBannerProvider} from './banners/DocumentBannerProvider'
import {documentBox, scroller, scrollerEnabled} from './DocumentPanel.css'
import {FormView} from './documentViews/FormView'
import {getActiveView} from './getActiveView'
import {DocumentPanelSubHeader} from './header/DocumentPanelSubHeader'

interface DocumentPanelProps {
  headerHeight: number | null
  rootElement: HTMLDivElement | null
  setActionsBoxElement: Dispatch<SetStateAction<HTMLDivElement | null>>
}

export const DocumentPanel = function DocumentPanel(props: DocumentPanelProps) {
  const {headerHeight, rootElement, setActionsBoxElement} = props
  const {activeViewId, displayed, documentId, editState, inspector, value, views, schemaType} =
    useDocumentPane()

  const {collapsed: layoutCollapsed} = usePaneLayout()
  const {collapsed} = usePane()
  const parentPortal = usePortal()
  const {features} = useStructureTool()
  const [_portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)
  const [documentScrollElement, setDocumentScrollElement] = useState<HTMLDivElement | null>(null)
  const [footerElement, setFooterElement] = useState<HTMLDivElement | null>(null)
  const footerHeight = useElementSize(footerElement)?.border.height
  const formContainerElement = useRef<HTMLFormElement | null>(null)

  const activeView = useMemo(() => getActiveView(views, activeViewId), [activeViewId, views])

  const showInspector = Boolean(!collapsed && inspector)
  // Keep the form mounted when the inspector takes over a collapsed layout.
  // Unmounting FormBuilder resets FullscreenPTEProvider, so a PTE that was in
  // full-pane mode comes back inline after the window is widened again.
  const showFormView = features.resizablePanes || !showInspector

  // Fullscreen PTE portals to this element. When the form is hidden, keep that
  // target inside the hidden subtree so the editor cannot cover the inspector.
  const portalElement: HTMLElement | null =
    features.splitPanes || !showFormView
      ? _portalElement || parentPortal.element
      : parentPortal.element

  // Calculate the height of the header
  const margins: [number, number, number, number] = useMemo(() => {
    if (layoutCollapsed) {
      return [headerHeight || 0, 0, footerHeight ? footerHeight + 2 : 2, 0]
    }

    return [0, 0, 2, 0]
  }, [layoutCollapsed, footerHeight, headerHeight])

  const formViewHidden = activeView.type !== 'form'

  const activeViewNode = useMemo(() => {
    if (activeView.type === 'component' && activeView.component) {
      const ActiveViewComponent = activeView.component
      return (
        <ActiveViewComponent
          document={{
            draft: editState?.draft || null,
            displayed: displayed || value,
            historical: displayed,
            published: editState?.published || null,
          }}
          documentId={documentId}
          options={activeView.options}
          schemaType={schemaType}
        />
      )
    }
    return false
  }, [activeView, displayed, documentId, editState?.draft, editState?.published, schemaType, value])

  const prevDocumentIdRef = useRef<string | undefined>(undefined)

  // Scroll to top when `documentId` changes (but not on initial render)
  useEffect(() => {
    if (!documentScrollElement?.scrollTo) return

    // Skip scroll on initial render
    if (prevDocumentIdRef.current === undefined) {
      prevDocumentIdRef.current = documentId
      return
    }

    // Only scroll if documentId actually changed
    if (prevDocumentIdRef.current !== documentId) {
      documentScrollElement.scrollTo(0, 0)
      prevDocumentIdRef.current = documentId
    }
  }, [documentId, documentScrollElement])

  const portalElements = useMemo(
    () => ({...parentPortal.elements, documentScrollElement: documentScrollElement}),
    [parentPortal.elements, documentScrollElement],
  )

  const inspectorPortalElements = {
    ...parentPortal.elements,
    [DOCUMENT_PANEL_PORTAL_ELEMENT]: showFormView ? portalElement : parentPortal.element,
  }

  return (
    <DocumentBannerProvider>
      <PaneContent>
        <Flex height="100%">
          <div
            data-testid="document-panel-form-view"
            hidden={!showFormView}
            style={{display: showFormView ? 'contents' : 'none'}}
          >
            <Flex
              className={layoutCollapsed ? undefined : scrollBorderScope}
              height="100%"
              flexDirection="column"
              flexBasis="0%"
              flexGrow={2}
            >
              <LegacyLayerProvider zOffset="paneHeader">
                <DocumentBanner />
                <DocumentPanelSubHeader />
              </LegacyLayerProvider>
              <Box className={documentBox} flexBasis="0%" flexGrow={2}>
                {/* The scroll container is the visible region for everything portaled into the pane
                  (between the sticky header and footer): popovers that escape dialogs use it as
                  their boundary, see PortalBoundaryProvider. */}
                <PortalBoundaryProvider
                  element={documentScrollElement}
                  portalElement={portalElement}
                >
                  <PortalProvider element={portalElement} __unstable_elements={portalElements}>
                    <BoundaryElementProvider element={documentScrollElement}>
                      <VirtualizerScrollInstanceProvider
                        scrollElement={documentScrollElement}
                        containerElement={formContainerElement}
                      >
                        <ScrollContainer
                          className={clsx(
                            scroller,
                            !layoutCollapsed && [scrollerEnabled, scrollBorderScroller],
                          )}
                          data-testid="document-panel-scroller"
                          ref={setDocumentScrollElement}
                        >
                          <FormView
                            hidden={formViewHidden}
                            margins={margins}
                            ref={formContainerElement}
                          />
                          {activeViewNode}
                        </ScrollContainer>

                        <div data-testid="document-panel-portal" ref={setPortalElement} />
                      </VirtualizerScrollInstanceProvider>
                    </BoundaryElementProvider>
                  </PortalProvider>
                </PortalBoundaryProvider>
              </Box>

              <DocumentLayoutFooter
                documentPanelPortalElement={portalElement}
                setFooterElement={setFooterElement}
                setActionsBoxElement={setActionsBoxElement}
              />
            </Flex>
          </div>
          {showInspector && (
            <BoundaryElementProvider element={rootElement}>
              <PortalProvider
                element={parentPortal.element}
                __unstable_elements={inspectorPortalElements}
              >
                <DocumentInspectorPanel
                  documentId={documentId}
                  documentType={schemaType.name}
                  flex={1}
                />
              </PortalProvider>
            </BoundaryElementProvider>
          )}
        </Flex>
      </PaneContent>
    </DocumentBannerProvider>
  )
}
