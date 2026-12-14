import {Box} from '@sanity/ui'
import {type DragEvent, type ReactNode, useRef, useState} from 'react'

import {BoundaryElementProvider} from '../../../ui-components/boundaryElement/BoundaryElementProvider'
import {type ContainerWidth} from '../../../ui-components/dialog/containerWidth'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {PopoverDialog} from '../../components/popoverDialog/PopoverDialog'
import {PresenceOverlay} from '../../presence/overlay/PresenceOverlay'
import {VirtualizerScrollInstanceProvider} from '../inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'

const PRESENCE_MARGINS: [number, number, number, number] = [0, 0, 1, 0]

interface SharedProps {
  children?: ReactNode
  header: string
  width: ContainerWidth
}
export interface DialogProps extends SharedProps {
  type: 'dialog'
  id?: string
  autofocus?: boolean
  onClose?: () => void
}

export interface PopoverProps extends SharedProps {
  type: 'popover'
  legacy_referenceElement: HTMLElement | null
  onClose: () => void
}

function onDragEnter(event: DragEvent<HTMLElement>) {
  return event.stopPropagation()
}

function onDrop(event: DragEvent<HTMLElement>) {
  return event.stopPropagation()
}

/**
 * @beta
 * Creates a dialog or a popover for editing content.
 * Handles presence and virtual scrolling.
 */
export function EditPortal(props: PopoverProps | DialogProps): React.JSX.Element {
  const {children, header, onClose, type, width} = props
  const [documentScrollElement, setDocumentScrollElement] = useState<HTMLDivElement | null>(null)
  const containerElement = useRef<HTMLDivElement | null>(null)

  const contents = (
    <PresenceOverlay margins={PRESENCE_MARGINS}>
      <Box ref={containerElement}>{children}</Box>
    </PresenceOverlay>
  )

  if (type === 'dialog') {
    return (
      <VirtualizerScrollInstanceProvider
        scrollElement={documentScrollElement}
        containerElement={containerElement}
      >
        <Dialog
          __unstable_autoFocus={props.autofocus}
          contentRef={setDocumentScrollElement}
          data-testid="edit-portal-dialog"
          header={header}
          id={props.id || ''}
          onClickOutside={onClose}
          onClose={onClose}
          onDragEnter={onDragEnter}
          onDrop={onDrop}
          width={width}
        >
          <BoundaryElementProvider element={documentScrollElement}>
            {contents}
          </BoundaryElementProvider>
        </Dialog>
      </VirtualizerScrollInstanceProvider>
    )
  }

  return (
    <PopoverDialog
      header={header}
      onClose={onClose}
      referenceElement={props.legacy_referenceElement}
      width={width}
      containerRef={setDocumentScrollElement}
    >
      <VirtualizerScrollInstanceProvider
        scrollElement={documentScrollElement}
        containerElement={containerElement}
      >
        <BoundaryElementProvider element={documentScrollElement}>
          {contents}
        </BoundaryElementProvider>
      </VirtualizerScrollInstanceProvider>
    </PopoverDialog>
  )
}
