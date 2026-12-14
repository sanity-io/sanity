import {PortableTextEditor, usePortableTextEditor} from '@portabletext/editor'
import {type RefObject, useCallback, useEffect, useMemo} from 'react'

import {useBoundaryElement} from '../../../../../astryx'
import {isEmptyItem} from '../../../../store/utils/isEmptyItem'
import {usePortableTextMemberItemElementRefs} from '../../contexts/PortableTextMemberItemElementRefsProvider'
import {usePortableTextMemberItems} from '../../hooks/usePortableTextMembers'
import {ObjectEditModal} from './ObjectEditModal'

/**
 * Whether the editor that owns `boundary` also owns `element`. A dialog opened from this editor
 * renders inside its DOM, and the editors in that dialog own their annotations themselves: an
 * element in another dialog than the boundary's belongs to the nested editor.
 */
function isInsideBoundary(boundary: HTMLElement | null, element: HTMLElement): boolean {
  return Boolean(
    boundary?.contains(element) && boundary.closest('dialog') === element.closest('dialog'),
  )
}

export function AnnotationObjectEditModal(props: {
  annotationOpeningRef: RefObject<boolean>
  focused: boolean | undefined
  onItemClose: () => void
  referenceBoundary: HTMLElement | null
}) {
  const {annotationOpeningRef} = props
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const editor = usePortableTextEditor()
  const boundaryElement = useBoundaryElement().element
  const portableTextMemberItems = usePortableTextMemberItems()
  const elementRefs = usePortableTextMemberItemElementRefs()
  const openAnnotation = useMemo(() => {
    return portableTextMemberItems.find((m) => m.kind === 'annotation' && m.member.open)
  }, [portableTextMemberItems])

  // The form state now reflects the annotation as open: the modal is rendering,
  // so the "opening" window (during which the annotation toolbar popover is
  // suppressed) is over.
  useEffect(() => {
    if (openAnnotation) {
      annotationOpeningRef.current = false
    }
  }, [annotationOpeningRef, openAnnotation])

  const onClose = useCallback(() => {
    if (!openAnnotation) {
      return
    }

    props.onItemClose()

    if (openAnnotation.node.value && isEmptyItem(openAnnotation.node.value) && openAnnotation) {
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      PortableTextEditor.removeAnnotation(editor, openAnnotation.node.schemaType)
    }

    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    PortableTextEditor.focus(editor)
  }, [editor, props, openAnnotation])

  if (!openAnnotation) {
    return null
  }

  const elementRef = elementRefs[openAnnotation.key]

  if (!elementRef || !isInsideBoundary(props.referenceBoundary, elementRef)) {
    return null
  }

  return (
    <ObjectEditModal
      defaultType="popover"
      floatingBoundary={boundaryElement}
      onClose={onClose}
      autoFocus={Boolean(props.focused)}
      referenceBoundary={props.referenceBoundary}
      referenceElement={elementRef}
      schemaType={openAnnotation.node.schemaType}
    >
      {openAnnotation.input}
    </ObjectEditModal>
  )
}
