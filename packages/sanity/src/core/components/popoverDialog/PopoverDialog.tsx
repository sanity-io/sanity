import {CloseIcon} from '@sanity/icons/Close'
import {Box, Flex, Text, VStack} from '@sanity/ui'
import {type Dispatch, type ReactNode, type SetStateAction, useCallback} from 'react'
import TrapFocus, {type ReactFocusLockProps} from 'react-focus-lock'

import {Button} from '../../../ui-components/button/Button'
import {type ContainerWidth} from '../../../ui-components/dialog/containerWidth'
import {Layer} from '../../../ui-components/layer/Layer'
import {Popover, type PopoverProps} from '../../../ui-components/popover/Popover'
import {usePortal} from '../../../ui-components/portal/usePortal'
import {PopoverContainer} from './PopoverContainer'
import {popover, stickyLayer} from './PopoverDialog.css'

const STICKY_STYLE = {position: 'sticky'} as const

interface PopoverDialogProps {
  children: ReactNode
  header?: ReactNode
  onClose: () => void
  referenceElement: PopoverProps['referenceElement']
  width?: ContainerWidth
  containerRef?: Dispatch<SetStateAction<HTMLDivElement | null>>
}

/** @internal */
export function PopoverDialog(props: PopoverDialogProps) {
  const {children, header, onClose, referenceElement, containerRef, width} = props
  const portal = usePortal()

  const handleClose = useCallback(() => {
    onClose()

    // Set focus to the reference element when closing
    referenceElement?.focus()
  }, [onClose, referenceElement])

  // If the popover is opened inside a portal, trap focus only in that portal.
  // This allows focus interactions in panes outside of the portal scope, which
  // is especially important if the popover contains links to content that opens
  // in a separate pane (such as a reference).
  //
  // Note that providing an allow list to `TrapFocus` in this way does not enable
  // keyboard navigation outside of the `TrapFocus` component. This can be
  // enabled using groups or shards.
  //
  // https://github.com/theKashey/react-focus-lock/issues/97#issuecomment-594844115
  const trapPaneFocus: ReactFocusLockProps['whiteList'] = (interactionElement) =>
    !portal.element || portal.element.contains(interactionElement)

  // @todo: these use the same styles as dialogs, can this be shared?
  const content = (
    <PopoverContainer width={width} data-testid="popover-dialog">
      <TrapFocus autoFocus whiteList={trapPaneFocus}>
        <VStack ref={containerRef}>
          <Layer className={stickyLayer} style={STICKY_STYLE}>
            <Box padding={2} paddingLeft={4}>
              <Flex alignItems="center" gap={2}>
                <Box flexBasis="0%" flexGrow={1}>
                  <Text size={1} truncate={1} weight="medium" as="div" trim={true}>
                    {header}
                  </Text>
                </Box>
                <Button
                  icon={CloseIcon}
                  mode="bleed"
                  onClick={handleClose}
                  tooltipProps={{content: 'Close'}}
                />
              </Flex>
            </Box>
          </Layer>
          <Box padding={4}>{children}</Box>
        </VStack>
      </TrapFocus>
    </PopoverContainer>
  )

  // Note: if you come here to attempt to add support for Escape to close and/or clickOutside to close, please read this first:
  //  - Escape must work with nested dialogs/popover. So if you have an array inside here that opens its items in another a popover,
  //    hitting escape should only close the topmost dialog
  //  - clickOutside needs to work through portals. So if you have an array inside here that opens its items in a dialog/portal,
  //    any clicks inside such dialogs or portals should not cause _this_ popover to close
  return (
    <Popover
      className={popover}
      constrainSize
      content={content}
      open
      overflow="auto"
      portal
      referenceElement={referenceElement}
    />
  )
}
