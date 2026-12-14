import {useCallback, useRef} from 'react'
import {type DocumentActionPopoverDialogProps} from 'sanity'

import {useClickOutsideEvent} from '../../../../../ui-components/hooks/useClickOutsideEvent'
import {useGlobalKeyDown} from '../../../../../ui-components/hooks/useGlobalKeyDown'
import {useLayer} from '../../../../../ui-components/layer/useLayer'
import {Popover} from '../../../../../ui-components/popover/Popover'

export function PopoverDialog(props: {
  dialog: DocumentActionPopoverDialogProps
  referenceElement: HTMLElement | null
}) {
  const {dialog, referenceElement} = props

  return (
    <Popover
      content={<PopoverDialogContent dialog={dialog} />}
      open
      placement="top"
      referenceElement={referenceElement}
    />
  )
}

/**
 * Popover rendered by custom document actions of dialog type `popover`.
 * Its content is user configurable through a public API.
 */
function PopoverDialogContent(props: {dialog: DocumentActionPopoverDialogProps}) {
  const {dialog} = props
  const {content, onClose} = dialog
  const {isTopLayer} = useLayer()
  const ref = useRef<HTMLDivElement | null>(null)

  const handleGlobalKeyDown = useCallback(
    (event: any) => {
      if (event.key === 'Escape' && isTopLayer) onClose()
    },
    [isTopLayer, onClose],
  )

  useGlobalKeyDown(handleGlobalKeyDown)
  useClickOutsideEvent(isTopLayer && onClose, () => [ref.current])

  return <div ref={ref}>{content}</div>
}
