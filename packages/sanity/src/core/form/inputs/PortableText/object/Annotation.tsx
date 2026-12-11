import {PortableTextEditor, usePortableTextEditor} from '@portabletext/editor'
import {type Path, type PortableTextObject} from '@sanity/types'
import {isEqual} from '@sanity/util/paths'
import {type ComponentType, useCallback, useEffect, useMemo, useState} from 'react'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {pathToString} from '../../../../field/paths/helpers'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {EMPTY_ARRAY} from '../../../../util/empty'
import {isEmptyItem} from '../../../store/utils/isEmptyItem'
import {useChildPresence} from '../../../studio/contexts/Presence'
import {type RenderCustomMarkers} from '../../../types/_transitional'
import {type BlockAnnotationProps} from '../../../types/blockProps'
import {
  type RenderAnnotationCallback,
  type RenderArrayOfObjectsItemCallback,
  type RenderBlockCallback,
  type RenderFieldCallback,
  type RenderInputCallback,
  type RenderPreviewCallback,
} from '../../../types/renderCallback'
import {useFormBuilder} from '../../../useFormBuilder'
import {DefaultMarkers} from '../_legacyDefaultParts/Markers'
import {type SetPortableTextMemberItemElementRef} from '../contexts/PortableTextMemberItemElementRefsProvider'
import {usePortableTextMemberSchemaTypes} from '../contexts/PortableTextMemberSchemaTypes'
import {type AnnotationEntry, useSelectedAnnotations} from '../contexts/SelectedAnnotationsContext'
import {debugRender} from '../debugRender'
import {useMemberValidation} from '../hooks/useMemberValidation'
import {usePortableTextMarkers} from '../hooks/usePortableTextMarkers'
import {usePortableTextMemberItem} from '../hooks/usePortableTextMembers'
import {Root, TooltipBox} from './Annotation.styles'

interface AnnotationProps {
  children: React.JSX.Element
  editorNodeFocused: boolean
  floatingBoundary: HTMLElement | null
  focused: boolean
  onItemClose: () => void
  onItemOpen: (path: Path) => void
  onPathFocus: (path: Path) => void
  path: Path
  readOnly?: boolean
  referenceBoundary: HTMLElement | null
  renderAnnotation?: RenderAnnotationCallback
  renderBlock?: RenderBlockCallback
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  renderCustomMarkers?: RenderCustomMarkers
  renderField: RenderFieldCallback
  renderInlineBlock?: RenderBlockCallback
  renderInput: RenderInputCallback
  renderItem: RenderArrayOfObjectsItemCallback
  renderPreview: RenderPreviewCallback
  selected: boolean
  setElementRef: SetPortableTextMemberItemElementRef
  schemaType: BlockAnnotationProps['schemaType']
  value: PortableTextObject
}

export function Annotation(props: AnnotationProps): React.JSX.Element {
  const {
    children,
    editorNodeFocused,
    floatingBoundary,
    focused,
    onItemClose,
    onItemOpen,
    onPathFocus,
    path,
    readOnly,
    referenceBoundary,
    renderAnnotation,
    renderBlock,
    renderCustomMarkers,
    renderField,
    renderInlineBlock,
    renderInput,
    renderItem,
    renderPreview,
    schemaType,
    selected,
    setElementRef,
    value,
  } = props
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {Markers = DefaultMarkers} = useFormBuilder().__internal.components
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const editor = usePortableTextEditor()
  const schemaTypes = usePortableTextMemberSchemaTypes()
  const {t} = useTranslation()
  const {register, unregister} = useSelectedAnnotations()
  const markDefPath: Path = useMemo(
    () => path.slice(0, path.length - 2).concat(['markDefs', {_key: value._key}]),
    [path, value._key],
  )
  const [spanElement, setSpanElement] = useState<HTMLSpanElement | null>(null)
  const memberItem = usePortableTextMemberItem(pathToString(markDefPath))
  const {validation} = useMemberValidation(memberItem?.node)
  const markers = usePortableTextMarkers(path)

  const text = useMemo(() => <span data-annotation="">{children}</span>, [children])

  const onOpen = useCallback(() => {
    if (memberItem) {
      // Take focus away from the editor so it doesn't accidentally propagate a new focusPath
      // for the text node that the annotation is attached to.
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      PortableTextEditor.blur(editor)
      // Open the annotation item (markDef object)
      onItemOpen(memberItem.node.path)
    }
  }, [editor, memberItem, onItemOpen])

  const onClose = useCallback(() => {
    onItemClose()
    if (isEmptyItem(value)) {
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      PortableTextEditor.removeAnnotation(editor, schemaType)
    }
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    PortableTextEditor.focus(editor)
  }, [editor, onItemClose, schemaType, value])

  const onRemove = useCallback(() => {
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    PortableTextEditor.removeAnnotation(editor, schemaType)
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    PortableTextEditor.focus(editor)
  }, [editor, schemaType])

  const markersToolTip = useMemo(
    () =>
      validation.length > 0 || markers.length > 0 ? (
        <Tooltip
          placement="bottom"
          portal="default"
          content={
            <TooltipBox>
              <Markers
                markers={markers}
                renderCustomMarkers={renderCustomMarkers}
                validation={validation}
              />
            </TooltipBox>
          }
        >
          {text}
        </Tooltip>
      ) : undefined,
    [Markers, markers, renderCustomMarkers, text, validation],
  )

  const presence = useChildPresence(path, true)
  const rootPresence = useMemo(
    () => presence.filter((p) => isEqual(p.path, path)),
    [path, presence],
  )

  const isOpen = Boolean(memberItem?.member.open)
  const input = memberItem?.input
  const nodePath = memberItem?.node.path || EMPTY_ARRAY
  const referenceElement = spanElement

  const title = schemaType.i18nTitleKey
    ? t(schemaType.i18nTitleKey)
    : schemaType.title || schemaType.name
  const annotationEntry = useMemo(
    (): AnnotationEntry => ({
      key: value._key,
      title,
      schemaType,
      onOpen,
      onRemove,
      referenceElement,
    }),
    [value._key, title, schemaType, onOpen, onRemove, referenceElement],
  )

  // Registered here rather than in the default rendering, so the popover lists the annotation
  // whether or not, and however often, a custom annotation component calls `renderDefault`.
  useEffect(() => {
    if (!selected || isOpen) {
      return undefined
    }
    register(annotationEntry)
    return () => unregister(annotationEntry.key)
  }, [annotationEntry, isOpen, register, selected, unregister])

  const ariaLabel = t('inputs.portable-text.annotation-aria-label')
  const renderDefault = useCallback(
    (defaultProps: BlockAnnotationProps) => renderDefaultAnnotation(defaultProps, ariaLabel),
    [ariaLabel],
  )

  const componentProps = useMemo(
    (): BlockAnnotationProps => ({
      __unstable_floatingBoundary: floatingBoundary,
      __unstable_referenceBoundary: referenceBoundary,
      __unstable_referenceElement: referenceElement,
      __unstable_textElementFocus: editorNodeFocused, // Is there focus on the related text element for this object?
      // Leave undefined (not false) when there's no member item, so "unknown" stays
      // distinguishable from "no changes" for the optional `changed` prop.
      changed: memberItem?.member.item.changed,
      children: input,
      focused,
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      markers,
      onClose,
      onOpen,
      onPathFocus,
      onRemove,
      open: isOpen,
      parentSchemaType: schemaTypes.block,
      path: nodePath,
      presence: rootPresence,
      readOnly: Boolean(readOnly),
      renderAnnotation,
      renderBlock,
      renderField,
      renderInlineBlock,
      renderInput,
      renderPreview,
      renderItem,
      renderDefault,
      schemaType,
      selected,
      textElement: markersToolTip || text,
      validation,
      value,
    }),
    [
      schemaTypes.block,
      editorNodeFocused,
      floatingBoundary,
      focused,
      input,
      isOpen,
      markers,
      memberItem?.member.item.changed,
      markersToolTip,
      nodePath,
      onClose,
      onOpen,
      onPathFocus,
      onRemove,
      readOnly,
      referenceBoundary,
      referenceElement,
      renderAnnotation,
      renderBlock,
      renderDefault,
      renderField,
      renderInlineBlock,
      renderInput,
      renderItem,
      renderPreview,
      rootPresence,
      schemaType,
      selected,
      text,
      validation,
      value,
    ],
  )

  const CustomComponent = schemaType.components?.annotation as
    | ComponentType<BlockAnnotationProps>
    | undefined

  const setRef = useCallback(
    (elm: HTMLSpanElement) => {
      if (memberItem) {
        setElementRef({key: memberItem.key, elementRef: elm})
      }
      setSpanElement(elm) // update state here so the reference element is available on first render
    },
    [memberItem, setElementRef, setSpanElement],
  )

  return useMemo(
    () => (
      <span ref={setRef} style={debugRender()}>
        {CustomComponent ? <CustomComponent {...componentProps} /> : renderDefault(componentProps)}
      </span>
    ),
    [CustomComponent, componentProps, renderDefault, setRef],
  )
}

/**
 * The default annotation rendering, as a component for the form's component resolver. The
 * popover registration belongs to `Annotation`, which renders every annotation in the editor.
 */
export function DefaultAnnotationComponent(props: BlockAnnotationProps): React.JSX.Element {
  const {t} = useTranslation()
  return renderDefaultAnnotation(props, t('inputs.portable-text.annotation-aria-label'))
}

/**
 * `renderDefault` for custom annotation components, which call it as a plain function: it must not
 * call hooks, and a component name would make the React Compiler add one.
 */
function renderDefaultAnnotation(
  props: BlockAnnotationProps,
  ariaLabel: string,
): React.JSX.Element {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const {markers, onOpen, readOnly, schemaType, textElement, validation} = props
  const isLink = schemaType.name === 'link'
  const hasError = validation.some((v) => v.level === 'error')
  const hasWarning = validation.some((v) => v.level === 'warning')
  const hasMarkers = markers.length > 0

  return (
    <Root
      $toneKey={annotationToneKey({hasError, hasWarning, isLink})}
      aria-label={ariaLabel}
      data-link={isLink ? '' : undefined}
      data-error={hasError ? '' : undefined}
      data-warning={hasWarning ? '' : undefined}
      data-markers={hasMarkers || undefined}
      onClick={readOnly ? onOpen : undefined}
    >
      {textElement}
    </Root>
  )
}

function annotationToneKey(state: {hasError: boolean; hasWarning: boolean; isLink: boolean}) {
  if (state.hasError) {
    return 'critical'
  }
  if (state.hasWarning) {
    return 'caution'
  }
  if (state.isLink) {
    return 'primary'
  }
  return 'default'
}
