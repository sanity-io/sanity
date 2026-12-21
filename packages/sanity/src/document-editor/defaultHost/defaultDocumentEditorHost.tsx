import {BoundaryElementProvider, Card, Layer, TextSkeleton} from '@sanity/ui'
import {useCallback, useState} from 'react'
import {PaneContext, PaneLayoutContext} from 'sanity/_singletons'
import {Box, Flex, Text} from 'ui5'

import {LegacyLayerProvider} from '../../core/components/transitional/LegacyLayerProvider'
import {DocumentPreviewPresence} from '../../core/presence/DocumentPreviewPresence'
import {Preview} from '../../core/preview/components/Preview'
import {DocumentBannerProvider} from '../banners/DocumentBannerProvider'
import {
  type DocumentEditorDocumentPreviewProps,
  type DocumentEditorFeatures,
  type DocumentEditorHost,
  type DocumentEditorPaneContentProps,
  type DocumentEditorPaneFooterProps,
  type DocumentEditorPaneHeaderProps,
  type DocumentEditorPaneProps,
} from '../host'
import {PaneContextMenuButton} from '../paneMenu/PaneContextMenuButton'
import {PaneHeaderActionButton} from '../paneMenu/PaneHeaderActionButton'
import {pane, paneContent, paneFooter} from './defaultDocumentEditorHost.css'

/**
 * A single pane that fills its container. It is never collapsed, so it resets the pane contexts of
 * any Structure pane it renders in.
 */
function DefaultPane(props: DocumentEditorPaneProps) {
  const {
    ref,
    children,
    currentMinWidth: _currentMinWidth,
    flex: _flex,
    minWidth: _minWidth,
    tone = 'default',
    ...rest
  } = props
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)

  const setRef = useCallback(
    (element: HTMLDivElement | null) => {
      setRootElement(element)
      if (typeof ref === 'function') {
        ref(element)
      } else if (ref) {
        ref.current = element
      }
    },
    [ref],
  )

  return (
    <PaneLayoutContext value={null}>
      <PaneContext value={null}>
        <Card {...rest} className={pane} ref={setRef} tone={tone}>
          <BoundaryElementProvider element={rootElement}>{children}</BoundaryElementProvider>
        </Card>
      </PaneContext>
    </PaneLayoutContext>
  )
}

function DefaultPaneContent(props: DocumentEditorPaneContentProps) {
  const {children, overflow} = props

  return (
    <Card className={paneContent} data-testid="pane-content" overflow={overflow} tone="inherit">
      {children}
    </Card>
  )
}

function DefaultPaneHeader(props: DocumentEditorPaneHeaderProps) {
  const {ref, appendTitle, backButton, border, loading, tabs, title} = props

  return (
    <LegacyLayerProvider zOffset="paneHeader">
      <Card borderBottom={border} data-testid="pane-header" ref={ref} tone="inherit">
        <Flex flexDirection="column" gap={3} padding={3}>
          <Flex alignItems="center" gap={3}>
            {backButton && (
              <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
                {backButton}
              </Box>
            )}
            <Box flexGrow={1} padding={2} style={{minWidth: 0}}>
              {loading ? (
                <TextSkeleton animated radius={1} size={1} style={{maxWidth: 160}} />
              ) : (
                <Flex alignItems="center" gap={1}>
                  <Text as="div" size={1} trim={true} truncate={1} weight="semibold">
                    {title}
                  </Text>
                  {appendTitle}
                </Flex>
              )}
            </Box>
          </Flex>
          {tabs && <Box overflow="auto">{tabs}</Box>}
        </Flex>
      </Card>
    </LegacyLayerProvider>
  )
}

function DefaultPaneFooter(props: DocumentEditorPaneFooterProps) {
  const {ref, children, padding} = props

  return (
    <LegacyLayerProvider zOffset="paneFooter">
      <Layer
        className={paneFooter}
        data-testid="pane-footer"
        // The same CSS hook for hiding the document footer as Structure's pane footer has.
        data-sanity-document-footer=""
        ref={ref}
      >
        <Card tone="inherit">
          <Box padding={padding}>{children}</Box>
        </Card>
      </Layer>
    </LegacyLayerProvider>
  )
}

function DefaultDocumentPreview(props: DocumentEditorDocumentPreviewProps) {
  const {layout, presence, schemaType, value} = props

  return (
    <Preview
      layout={layout}
      schemaType={schemaType}
      status={
        presence && presence.length > 0 ? <DocumentPreviewPresence presence={presence} /> : null
      }
      value={value}
    />
  )
}

function NoMaximizedPaneTitle() {
  return null
}

/**
 * The features of a tool that renders the editor on its own: no panes to split or go back to. The
 * inspector opens beside the form, in a resizable panel.
 *
 * @internal
 */
export const DEFAULT_DOCUMENT_EDITOR_FEATURES: DocumentEditorFeatures = {
  backButton: false,
  perspectivePicker: true,
  resizablePanes: true,
  reviewChanges: true,
  splitPanes: false,
  splitViews: false,
}

/**
 * A neutral pane shell for the editor, for tools that do not have panes of their own.
 *
 * @internal
 */
export const DEFAULT_DOCUMENT_EDITOR_HOST_COMPONENTS: DocumentEditorHost['components'] = {
  DocumentBannerProvider,
  DocumentPreview: DefaultDocumentPreview,
  MaximizedPaneTitle: NoMaximizedPaneTitle,
  Pane: DefaultPane,
  PaneContent: DefaultPaneContent,
  PaneContextMenuButton,
  PaneFooter: DefaultPaneFooter,
  PaneHeader: DefaultPaneHeader,
  PaneHeaderActionButton,
}

/**
 * The host `DocumentEditor` uses when the tool passes none: the default features, the neutral
 * pane shell and no maximized pane.
 *
 * @internal
 */
export const DEFAULT_DOCUMENT_EDITOR_HOST: DocumentEditorHost = {
  features: DEFAULT_DOCUMENT_EDITOR_FEATURES,
  hasMaximizedPane: false,
  isMaximizedPane: false,
  components: DEFAULT_DOCUMENT_EDITOR_HOST_COMPONENTS,
}
