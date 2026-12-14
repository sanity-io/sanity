import {
  type AnnotationRenderProps,
  type BlockObjectRenderProps,
  type DecoratorRenderProps,
  defineAnnotation,
  defineBlockObject,
  defineDecorator,
  defineInlineObject,
  defineSpan,
  defineTextBlock,
  type EditorSelection,
  type InlineObjectRenderProps,
  type RangeDecoration,
  type RegistrableNode,
  type SpanRenderProps,
  type TextBlockRenderProps,
  useEditor,
} from '@portabletext/editor'
import {NodePlugin} from '@portabletext/editor/plugins'
import {DndProvider, useDropPosition} from '@portabletext/plugin-dnd'
import {ListIndexProvider, useListIndex} from '@portabletext/plugin-list-index'
import {getSanitySubSchema} from '@portabletext/sanity-bridge'
import {type Path, type PortableTextBlock, type PortableTextTextBlock} from '@sanity/types'
import {Box} from '@sanity/ui'
import {toString as pathToString} from '@sanity/util/paths'
import {
  type CSSProperties,
  type ReactNode,
  Suspense,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'

import {BoundaryElementProvider} from '../../../../ui-components/boundaryElement/BoundaryElementProvider'
import {useBoundaryElement} from '../../../../ui-components/boundaryElement/useBoundaryElement'
import {Layer} from '../../../../ui-components/layer/Layer'
import {Portal} from '../../../../ui-components/portal/Portal'
import {PortalProvider} from '../../../../ui-components/portal/PortalProvider'
import {usePortal} from '../../../../ui-components/portal/usePortal'
import {ChangeIndicator} from '../../../changeIndicators/ChangeIndicator'
import {PortalBoundaryProvider} from '../../../components/portalBoundary/PortalBoundaryProvider'
import {usePortalBoundary} from '../../../components/portalBoundary/usePortalBoundary'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {EMPTY_ARRAY} from '../../../util/empty'
import {ActivateOnFocus} from '../../components/ActivateOnFocus/ActivateOnFocus'
import {type RenderCustomMarkers, type RenderBlockActionsCallback} from '../../types/_transitional'
import {
  type ArrayOfObjectsInputProps,
  type OnPasteFn,
  type PortableTextInputProps,
} from '../../types/inputProps'
import {pathToAnchorIdent} from '../../utils/pathToAnchorIdent'
import {UploadTargetCard} from '../files/common/uploadTarget/UploadTargetCard'
import {BlockObjectFallback, TextBlockFallback} from './BlockFallback'
import {expandedLayer, root, stringDiffContainer} from './Compositor.css'
import {useSetPortableTextMemberItemElementRef} from './contexts/PortableTextMemberItemElementRefsProvider'
import {usePortableTextMemberSchemaTypes} from './contexts/PortableTextMemberSchemaTypes'
import {SelectedAnnotationsProvider} from './contexts/SelectedAnnotationsContext'
import {Editor} from './Editor'
import {type PortableTextInputHotkeys, useHotkeys} from './hooks/useHotKeys'
import {useIsDarkColorScheme} from './hooks/useIsDarkColorScheme'
import {useTrackFocusPath} from './hooks/useTrackFocusPath'
import {Annotation} from './object/Annotation'
import {BlockObject} from './object/BlockObject'
import {CombinedAnnotationPopover} from './object/CombinedAnnotationPopover'
import {InlineObject} from './object/InlineObject'
import {AnnotationObjectEditModal} from './object/modals/AnnotationObjectEditModal'
import {Decorator} from './text/Decorator'
import {ListItem} from './text/ListItem'
import {Style} from './text/Style'
import {TextBlock} from './text/TextBlock'
import {UnknownMarks, UnknownValue} from './text/UnknownValue'
import {warnOnce} from './warnOnce'

interface InputProps extends ArrayOfObjectsInputProps<PortableTextBlock> {
  elementRef: React.RefObject<HTMLDivElement | null>
  hasFocusWithin: boolean
  hideToolbar?: boolean
  hotkeys?: PortableTextInputHotkeys
  isActive: boolean
  isFullscreen: boolean
  onActivate: () => void
  onCopy?: PortableTextInputProps['onCopy']
  onPaste?: OnPasteFn
  onToggleFullscreen: () => void
  path: Path
  rangeDecorations?: RangeDecoration[]
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  renderBlockActions?: RenderBlockActionsCallback
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  renderCustomMarkers?: RenderCustomMarkers
}

// `Layer` positions itself inline, which wins over the class of the expanded layer
const LAYER_POSITION: CSSProperties = {position: 'absolute'}

/** @internal */
export function Compositor(props: Omit<InputProps, 'schemaType' | 'arrayFunctions'>): ReactNode {
  const {
    changed,
    elementRef,
    focused,
    focusPath = EMPTY_ARRAY,
    elementProps,
    hasFocusWithin,
    hideToolbar,
    hotkeys,
    isActive,
    isFullscreen,
    onActivate,
    onCopy,
    onItemClose,
    onItemOpen,
    onItemRemove,
    onPaste,
    onPathFocus,
    onSelectFile,
    onToggleFullscreen,
    onUpload,
    path,
    rangeDecorations,
    readOnly,
    renderAnnotation,
    renderBlock,
    renderBlockActions,
    renderCustomMarkers,
    renderField,
    renderInlineBlock,
    renderInput,
    renderItem,
    renderPreview,
    value,
  } = props

  const schemaTypes = usePortableTextMemberSchemaTypes()
  const setElementRef = useSetPortableTextMemberItemElementRef()
  const editor = useEditor()
  const {t} = useTranslation()

  // Tracks that an annotation object edit modal has been requested to open,
  // but the form state doesn't reflect it as open yet. Inserting an annotation
  // from the toolbar (or clicking "Edit" on an existing one) renders the
  // annotated text as selected before `member.open` propagates, and without
  // this signal the CombinedAnnotationPopover would flash in that window.
  // The flag is set synchronously when the open is requested, and cleared by
  // AnnotationObjectEditModal once the modal renders (or on item close).
  const annotationOpeningRef = useRef(false)

  const handleItemOpen = useCallback(
    (itemPath: Path) => {
      const relativePath = itemPath.slice(path.length)
      if (relativePath.some((segment) => segment === 'markDefs')) {
        annotationOpeningRef.current = true
      }
      onItemOpen(itemPath)
    },
    [onItemOpen, path],
  )

  const handleItemClose = useCallback(() => {
    annotationOpeningRef.current = false
    onItemClose()
  }, [onItemClose])

  const boundaryElement = useBoundaryElement().element
  const [wrapperElement, setWrapperElement] = useState<HTMLDivElement | null>(null)
  // Ignores the detach: the editor renders through a portal into this element, and when something
  // in it suspends (a lazy schema type icon in the toolbar), the field's boundary hides it and
  // detaches its refs. Dropping the element would unmount the editor, so the boundary would reveal
  // it, the ref would mount the editor again, and it would suspend again, until "Maximum update
  // depth exceeded". The element survives the hiding.
  const setWrapperRef = useCallback((element: HTMLDivElement | null) => {
    if (element) setWrapperElement(element)
  }, [])
  const [scrollElement, setScrollElement] = useState<HTMLElement | null>(null)
  const floatingBoundary = isFullscreen ? scrollElement : boundaryElement
  // In fullscreen the editor covers the pane's content area and its own scroll element is the
  // region popovers that escape object modals must respect (below the fullscreen toolbar),
  // so it replaces the pane's declared portal boundary while expanded.
  const inheritedPortalBoundary = usePortalBoundary()
  const portalBoundary = isFullscreen ? scrollElement : inheritedPortalBoundary

  const handleToggleFullscreen = useCallback(() => {
    onToggleFullscreen()
  }, [onToggleFullscreen])

  const hotkeysWithFullscreenToggle = useMemo(
    () => ({
      ...hotkeys,
      custom: {
        'mod+enter': onToggleFullscreen,
        ...hotkeys?.custom,
      },
    }),

    [hotkeys, onToggleFullscreen],
  )

  const editorHotkeys = useHotkeys(hotkeysWithFullscreenToggle)

  const _renderBlockActions = !!value && renderBlockActions ? renderBlockActions : undefined
  const _renderCustomMarkers = !!value && renderCustomMarkers ? renderCustomMarkers : undefined

  const [portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)

  const renderTextBlock = useCallback(
    (textBlockProps: TextBlockRenderProps) => {
      const {attributes, focused: blockFocused, node, path: blockPath, selected} = textBlockProps
      const block = node
      const fullyQualifiedPath = path.concat(blockPath)
      // The position's sub-schema is the single source for resolving the
      // block's vocabulary: `Style` and `ListItem` receive the resolved
      // types instead of looking them up themselves, so the affordance and
      // the rendering can never disagree (a merged-schema lookup could
      // resolve a style the block's own sub-schema doesn't declare).
      const subSchema = getSanitySubSchema(
        schemaTypes.portableText,
        editor.getSnapshot().context.value,
        blockPath,
      )
      const styleSchemaType =
        block.style !== undefined
          ? subSchema.styles.find((style) => style.value === block.style)
          : undefined
      const listSchemaType =
        block.listItem !== undefined
          ? subSchema.lists.find((list) => list.value === block.listItem)
          : undefined

      let inner = textBlockProps.children
      if (block.style !== undefined) {
        inner = (
          <Style
            block={block}
            focused={blockFocused}
            sanitySchemaType={styleSchemaType}
            selected={selected}
          >
            {inner}
          </Style>
        )
      }
      if (block.listItem !== undefined) {
        inner = (
          <ListItem
            block={block}
            focused={blockFocused}
            sanitySchemaType={listSchemaType}
            selected={selected}
          >
            {inner}
          </ListItem>
        )
      }

      // One affordance per block, with the labels joined, so an
      // unknown style and an unknown list type on the same block don't nest
      // two bordered wrappers with two competing tooltips.
      const unknownValueLabels: string[] = []
      if (block.style !== undefined && styleSchemaType === undefined) {
        warnOnce(
          `Could not find schema type for style: ${block.style} at ${pathToString(fullyQualifiedPath)}`,
        )
        unknownValueLabels.push(t('inputs.portable-text.unknown-value.style', {name: block.style}))
      }
      if (block.listItem !== undefined && listSchemaType === undefined) {
        warnOnce(
          `Could not find schema type for list item: ${block.listItem} at ${pathToString(fullyQualifiedPath)}`,
        )
        unknownValueLabels.push(
          t('inputs.portable-text.unknown-value.list-item', {name: block.listItem}),
        )
      }
      if (unknownValueLabels.length > 0) {
        inner = (
          <UnknownValue block labels={unknownValueLabels}>
            {inner}
          </UnknownValue>
        )
      }

      // One boundary per top-level block, inside the shell that carries the editor's element
      // attributes: a lazy block, inline object or annotation component holds up this block only,
      // and the rest of the document keeps rendering (and streaming in) around it.
      return (
        <TextBlockShell attributes={attributes} block={block} path={blockPath}>
          <BlockDropIndicator path={blockPath} edge="start" />
          <Suspense
            fallback={
              <TextBlockFallback
                hasBlockActions={Boolean(_renderBlockActions)}
                isFullscreen={isFullscreen}
                listItem={block.listItem}
                nested={blockPath.length > 1}
                style={block.style}
              />
            }
          >
            <TextBlock
              floatingBoundary={floatingBoundary}
              focused={blockFocused}
              isFullscreen={isFullscreen}
              listItem={listSchemaType !== undefined ? block.listItem : undefined}
              onItemClose={handleItemClose}
              onItemOpen={handleItemOpen}
              onItemRemove={onItemRemove}
              onPathFocus={onPathFocus}
              path={fullyQualifiedPath}
              readOnly={readOnly}
              referenceBoundary={scrollElement}
              renderAnnotation={renderAnnotation}
              renderField={renderField}
              renderInlineBlock={renderInlineBlock}
              renderInput={renderInput}
              renderItem={renderItem}
              renderBlockActions={_renderBlockActions}
              renderCustomMarkers={_renderCustomMarkers}
              renderPreview={renderPreview}
              renderBlock={renderBlock}
              schemaType={schemaTypes.block}
              selected={selected}
              setElementRef={setElementRef}
              value={block}
              anchorIdent={pathToAnchorIdent('input', fullyQualifiedPath)}
              relativePath={blockPath}
            >
              {inner}
            </TextBlock>
          </Suspense>
          <BlockDropIndicator path={blockPath} edge="end" />
        </TextBlockShell>
      )
    },
    [
      _renderBlockActions,
      _renderCustomMarkers,
      editor,
      floatingBoundary,
      isFullscreen,
      handleItemClose,
      handleItemOpen,
      onItemRemove,
      onPathFocus,
      path,
      readOnly,
      renderAnnotation,
      renderBlock,
      renderField,
      renderInlineBlock,
      renderInput,
      renderItem,
      renderPreview,
      schemaTypes.block,
      schemaTypes.portableText,
      scrollElement,
      setElementRef,
      t,
    ],
  )

  const renderBlockObject = useCallback(
    (blockProps: BlockObjectRenderProps) => {
      const {attributes, focused: blockFocused, node, path: blockPath, selected} = blockProps
      const sanitySchemaType = getSanitySubSchema(
        schemaTypes.portableText,
        editor.getSnapshot().context.value,
        blockPath,
      ).blockObjects.find((memberType) => memberType.name === node._type)
      if (!sanitySchemaType) {
        // `getSanitySubSchema` returned the sub-schema at this path, but no
        // block-object type in it matches `node._type`.
        throw new Error(`Could not find Sanity schema type for block object: ${node._type}`)
      }
      // Same per-block boundary as text blocks; the element attributes and the editor's void
      // children stay mounted outside it.
      return (
        <div {...attributes}>
          <BlockDropIndicator path={blockPath} edge="start" />
          {blockProps.children}
          <div contentEditable={false} draggable={!readOnly}>
            <Suspense
              fallback={
                <BlockObjectFallback
                  hasBlockActions={Boolean(_renderBlockActions)}
                  isFullscreen={isFullscreen}
                  nested={blockPath.length > 1}
                />
              }
            >
              <BlockObject
                floatingBoundary={floatingBoundary}
                focused={blockFocused}
                isFullscreen={isFullscreen}
                onItemClose={handleItemClose}
                onItemOpen={handleItemOpen}
                onItemRemove={onItemRemove}
                onPathFocus={onPathFocus}
                path={path.concat(blockPath)}
                readOnly={readOnly}
                referenceBoundary={scrollElement}
                relativePath={blockPath}
                renderAnnotation={renderAnnotation}
                renderBlock={renderBlock}
                renderBlockActions={_renderBlockActions}
                renderCustomMarkers={_renderCustomMarkers}
                renderField={renderField}
                renderInlineBlock={renderInlineBlock}
                renderInput={renderInput}
                renderItem={renderItem}
                renderPreview={renderPreview}
                schemaType={sanitySchemaType}
                selected={selected}
                setElementRef={setElementRef}
                value={node}
              />
            </Suspense>
          </div>
          <BlockDropIndicator path={blockPath} edge="end" />
        </div>
      )
    },
    [
      floatingBoundary,
      scrollElement,
      schemaTypes.portableText,
      isFullscreen,
      handleItemClose,
      handleItemOpen,
      onItemRemove,
      onPathFocus,
      path,
      readOnly,
      renderAnnotation,
      renderBlock,
      _renderBlockActions,
      _renderCustomMarkers,
      renderField,
      renderInlineBlock,
      renderInput,
      renderItem,
      renderPreview,
      setElementRef,
      editor,
    ],
  )

  const renderInlineObject = useCallback(
    (childProps: InlineObjectRenderProps) => {
      const {attributes, focused: childFocused, node, path: childPath, selected} = childProps
      const sanitySchemaType = getSanitySubSchema(
        schemaTypes.portableText,
        editor.getSnapshot().context.value,
        childPath,
      ).inlineObjects.find((memberType) => memberType.name === node._type)
      if (!sanitySchemaType) {
        // `getSanitySubSchema` returned the sub-schema at this path, but no
        // inline-object type in it matches `node._type`.
        throw new Error(`Could not find Sanity schema type for inline object: ${node._type}`)
      }
      return (
        <span {...attributes}>
          {childProps.children}
          <span draggable={!readOnly} style={{display: 'inline-block'}}>
            <InlineObject
              floatingBoundary={floatingBoundary}
              focused={childFocused}
              onItemClose={handleItemClose}
              onItemOpen={handleItemOpen}
              onPathFocus={onPathFocus}
              path={path.concat(childPath)}
              readOnly={readOnly}
              referenceBoundary={scrollElement}
              relativePath={childPath}
              renderAnnotation={renderAnnotation}
              renderBlock={renderBlock}
              renderCustomMarkers={renderCustomMarkers}
              renderField={renderField}
              renderInlineBlock={renderInlineBlock}
              renderInput={renderInput}
              renderItem={renderItem}
              renderPreview={renderPreview}
              schemaType={sanitySchemaType}
              selected={selected}
              setElementRef={setElementRef}
              value={node}
            />
          </span>
        </span>
      )
    },
    [
      schemaTypes.portableText,
      floatingBoundary,
      handleItemClose,
      handleItemOpen,
      onPathFocus,
      path,
      readOnly,
      scrollElement,
      renderAnnotation,
      renderBlock,
      renderCustomMarkers,
      renderField,
      renderInlineBlock,
      renderInput,
      renderItem,
      renderPreview,
      setElementRef,
      editor,
    ],
  )

  const renderSpan = useCallback(
    (spanProps: SpanRenderProps) => <UnknownMarks {...spanProps} portableTextPath={path} />,
    [path],
  )

  const renderDecoratorNode = useCallback(
    (decoratorProps: DecoratorRenderProps) => (
      <Decorator {...decoratorProps} portableTextPath={path} />
    ),
    [path],
  )

  const renderAnnotationNode = useCallback(
    (annotationProps: AnnotationRenderProps) => {
      const {
        annotation,
        children,
        focused: editorNodeFocused,
        path: aPath,
        selected,
      } = annotationProps
      const annotationPath = [...aPath.slice(0, -2), 'markDefs', {_key: annotation._key}]
      const sanitySchemaType = getSanitySubSchema(
        schemaTypes.portableText,
        editor.getSnapshot().context.value,
        annotationPath,
      ).annotations.find((t) => t.name === annotation._type)
      if (!sanitySchemaType) {
        // The value predates a schema change (for example an annotation type
        // that was removed). Render the annotated text plainly instead of
        // crashing.
        warnOnce(
          `Could not find schema type for annotation: ${annotation._type} at ${pathToString(path.concat(aPath))}`,
        )
        // No affordance here: the span render (`UnknownMarks`) resolves the
        // annotation type against the same sub-schema and already wraps the
        // text, so wrapping again would nest two affordances.
        return <>{children}</>
      }
      return (
        <Annotation
          editorNodeFocused={editorNodeFocused}
          floatingBoundary={floatingBoundary}
          focused={Boolean(focused)}
          onItemClose={handleItemClose}
          onItemOpen={handleItemOpen}
          onPathFocus={onPathFocus}
          path={path.concat(aPath)}
          readOnly={readOnly}
          referenceBoundary={scrollElement}
          renderAnnotation={renderAnnotation}
          renderBlock={renderBlock}
          renderCustomMarkers={renderCustomMarkers}
          renderField={renderField}
          renderInlineBlock={renderInlineBlock}
          renderInput={renderInput}
          renderItem={renderItem}
          renderPreview={renderPreview}
          schemaType={sanitySchemaType}
          selected={selected}
          setElementRef={setElementRef}
          value={annotation}
        >
          {children}
        </Annotation>
      )
    },
    [
      schemaTypes.portableText,
      floatingBoundary,
      scrollElement,
      focused,
      handleItemClose,
      handleItemOpen,
      onPathFocus,
      path,
      readOnly,
      renderAnnotation,
      renderBlock,
      renderCustomMarkers,
      renderField,
      renderInlineBlock,
      renderInput,
      renderItem,
      renderPreview,
      setElementRef,
      editor,
    ],
  )

  // Stable reference: `NodePlugin` re-runs its registration effect when
  // `nodes` changes by reference.
  const catchAllNodes = useMemo<RegistrableNode[]>(
    () => [
      defineTextBlock({type: '*', render: renderTextBlock}),
      defineBlockObject({type: '*', render: renderBlockObject}),
      defineInlineObject({type: '*', render: renderInlineObject}),
      defineSpan({type: '*', render: renderSpan}),
      defineDecorator({type: '*', render: renderDecoratorNode}),
      defineAnnotation({type: '*', render: renderAnnotationNode}),
    ],
    [
      renderTextBlock,
      renderBlockObject,
      renderInlineObject,
      renderSpan,
      renderDecoratorNode,
      renderAnnotationNode,
    ],
  )
  const ariaDescribedBy = elementProps['aria-describedby']

  // Create an initial editor selection based on the focusPath
  // at the time that the editor mounts. Any updates to the
  // focusPath later will be handled by the useTrackFocusPath hook.
  // The initial selection is handled explicitly as a separate
  // prop to the Editable PTE component (initialSelection) so that
  // selections can be set initially even though the editor value
  // might not be fully propagated or rendered yet.
  const [initialSelection] = useState<EditorSelection | undefined>(() => {
    // We can be sure that the focusPath is pointing directly to
    // editor content when hasFocusWithin is true.
    if (hasFocusWithin) {
      return {
        anchor: {
          path: focusPath,
          offset: 0,
        },
        focus: {
          path: focusPath,
          offset: 0,
        },
      }
    }
    return undefined
  })

  const isOneLineEditor = Boolean(schemaTypes.block.options?.oneLine)

  const editorNode = useMemo(
    () => (
      <UploadTargetCard
        isReadOnly={readOnly}
        onSelectFile={onSelectFile}
        onUpload={onUpload}
        pasteTarget={wrapperElement || undefined}
        tabIndex={-1}
        types={schemaTypes.portableText.of}
      >
        <div className={stringDiffContainer}>
          <Editor
            ariaDescribedBy={ariaDescribedBy}
            elementRef={elementRef}
            initialSelection={initialSelection}
            hideToolbar={hideToolbar}
            hotkeys={editorHotkeys}
            isActive={isActive}
            isFullscreen={isFullscreen}
            isOneLine={isOneLineEditor}
            onItemOpen={handleItemOpen}
            onCopy={onCopy}
            onPaste={onPaste}
            onToggleFullscreen={handleToggleFullscreen}
            path={path}
            rangeDecorations={rangeDecorations}
            readOnly={readOnly}
            setPortalElement={setPortalElement}
            scrollElement={scrollElement}
            setScrollElement={setScrollElement}
          />
        </div>
      </UploadTargetCard>
    ),

    // Keep only stable ones here!
    [
      readOnly,
      onSelectFile,
      onUpload,
      wrapperElement,
      schemaTypes.portableText.of,
      ariaDescribedBy,
      elementRef,
      initialSelection,
      hideToolbar,
      editorHotkeys,
      isActive,
      isFullscreen,
      isOneLineEditor,
      handleItemOpen,
      onCopy,
      onPaste,
      handleToggleFullscreen,
      path,
      rangeDecorations,
      scrollElement,
    ],
  )

  const portal = usePortal()
  const isDark = useIsDarkColorScheme()
  const blendModeStyle = useMemo(
    () => ({'--pt-blend-mode': isDark ? 'screen' : 'multiply'}) as CSSProperties,
    [isDark],
  )
  const portalElements = useMemo(
    () => ({
      collapsed: wrapperElement,
      default: portal.element,
      editor: portalElement,
      expanded: portal.element,
    }),

    [portal.element, portalElement, wrapperElement],
  )

  // Scroll to the DOM element of the "opened" portable text member when relevant.
  useTrackFocusPath({
    focusPath,
    ptInputPath: path,
    boundaryElement: scrollElement,
    onItemClose: handleItemClose,
  })

  // The editor should have a focus ring when the field itself is focused,
  // or focus is pointing directly to a node inside the editor
  // (as opposed to focus on fields inside object nodes like annotations, inline blocks etc.)
  const editorFocused = focused || hasFocusWithin

  return (
    <SelectedAnnotationsProvider>
      <DndProvider>
        <ListIndexProvider>
          <NodePlugin nodes={catchAllNodes} />
          <PortalProvider __unstable_elements={portalElements} element={portal.element}>
            <PortalBoundaryProvider element={portalBoundary} portalElement={portal.element}>
              <BoundaryElementProvider element={floatingBoundary}>
                <ActivateOnFocus onActivate={onActivate} isOverlayActive={!isActive}>
                  <ChangeIndicator
                    disabled={isFullscreen}
                    hasFocus={Boolean(focused)}
                    isChanged={changed}
                    path={path}
                  >
                    <div
                      className={root}
                      data-focused={editorFocused ? '' : undefined}
                      data-read-only={readOnly ? '' : undefined}
                      style={blendModeStyle}
                    >
                      <Box data-wrapper="" ref={setWrapperRef}>
                        <Portal __unstable_name={isFullscreen ? 'expanded' : 'collapsed'}>
                          {isFullscreen ? (
                            <Layer className={expandedLayer} style={LAYER_POSITION}>
                              {editorNode}
                            </Layer>
                          ) : (
                            editorNode
                          )}
                          <AnnotationObjectEditModal
                            annotationOpeningRef={annotationOpeningRef}
                            focused={focused}
                            onItemClose={handleItemClose}
                            referenceBoundary={scrollElement}
                          />
                          <CombinedAnnotationPopover
                            annotationOpeningRef={annotationOpeningRef}
                            referenceBoundary={scrollElement}
                          />
                        </Portal>
                      </Box>
                      <div data-border="" />
                    </div>
                  </ChangeIndicator>
                </ActivateOnFocus>
              </BoundaryElementProvider>
            </PortalBoundaryProvider>
          </PortalProvider>
        </ListIndexProvider>
      </DndProvider>
    </SelectedAnnotationsProvider>
  )
}

function DropIndicator() {
  return (
    <div
      className="pt-drop-indicator"
      contentEditable={false}
      style={{
        position: 'absolute',
        width: '100%',
        height: 1,
        borderBottom: '1px solid currentColor',
        zIndex: 5,
      }}
    >
      <span />
    </div>
  )
}

function BlockDropIndicator(props: {path: Path; edge: 'start' | 'end'}) {
  const dropPosition = useDropPosition(props.path)
  return dropPosition === props.edge ? <DropIndicator /> : null
}

// Reproduces the list classes and `data-level`/`data-list-index` the engine's
// own text-block render emits: Studio's CSS keys ordered-list numbering off
// `[data-level][data-list-index]` and inter-item spacing off `.pt-list-item*`.
// `data-list-index` comes from `useListIndex`; the new pipeline doesn't expose
// the engine's list-index map.
function TextBlockShell(props: {
  attributes: TextBlockRenderProps['attributes']
  block: PortableTextTextBlock
  children: ReactNode
  path: Path
}) {
  const {attributes, block, children, path: blockPath} = props
  const listIndex = useListIndex(blockPath)
  // `level` is optional even on list items; default it to 1 so `data-level` is
  // always present for `Editor.css`' `[data-level][data-list-index]`
  // ordered-list counter.
  const level = block.listItem !== undefined ? (block.level ?? 1) : block.level
  return (
    <div
      {...attributes}
      className={
        block.listItem !== undefined ? `pt-list-item pt-list-item-${block.listItem}` : undefined
      }
      {...(level !== undefined ? {'data-level': level} : {})}
      {...(listIndex !== undefined ? {'data-list-index': listIndex} : {})}
    >
      {children}
    </div>
  )
}
