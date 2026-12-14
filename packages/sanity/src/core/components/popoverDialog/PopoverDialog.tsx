import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {usePortal} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {type Dispatch, type ReactNode, type SetStateAction, useCallback} from 'react'
import TrapFocus, {type ReactFocusLockProps} from 'react-focus-lock'

import {Button} from '../../../ui-components/button/Button'
import {Popover, type PopoverProps} from '../../../ui-components/popover/Popover'
import {usePortal as useStudioPortal} from '../../astryx/layer/usePortal'
import {PopoverContainer, type PopoverContainerWidth} from './PopoverContainer'

const styles = stylex.create({
  // Make the popover scrollable if it overflows the viewport.
  // Reserve space for the scrollbar so content that grows past the viewport
  // (e.g. when switching tabs) doesn't cause a horizontal layout shift.
  // position:relative makes the wrapper an offsetParent so change-connector
  // geometry subtracts its scrollTop.
  popover: {
    overflow: 'auto',
    position: 'relative',
    scrollbarGutter: 'stable',
  },
  // The header is sticky so that it is always visible when scrolling
  header: {
    backgroundColor: 'var(--card-bg-color)',
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--card-border-color)',
    borderTopLeftRadius: primitives['--sanity-radius-3'],
    borderTopRightRadius: primitives['--sanity-radius-3'],
    position: 'sticky',
    top: 0,
    width: '100%',
    zIndex: 1,
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
  },
  title: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
})

interface PopoverDialogProps {
  children: ReactNode
  header?: ReactNode
  onClose: () => void
  referenceElement: PopoverProps['referenceElement']
  width: PopoverContainerWidth | PopoverContainerWidth[] | undefined
  containerRef?: Dispatch<SetStateAction<HTMLDivElement | null>>
}

/** @internal */
export function PopoverDialog(props: PopoverDialogProps) {
  const {children, header, onClose, referenceElement, containerRef, width} = props
  // Studio UI stack eval (Astryx arm): a surface may provide its portal through the v4 or the gap
  // kit's `PortalProvider` while the port is under way; the v4 read leaves with v4 in phase D
  const portal = usePortal()
  const studioPortal = useStudioPortal()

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
    !portal.element ||
    portal.element.contains(interactionElement) ||
    Boolean(studioPortal.element?.contains(interactionElement))

  // @todo: these use the same styles as dialogs, can this be shared?
  const content = (
    <PopoverContainer width={width} data-testid="popover-dialog">
      <TrapFocus autoFocus whiteList={trapPaneFocus}>
        <div ref={containerRef} {...stylex.props(styles.column)}>
          <div {...stylex.props(styles.header)}>
            <HStack
              align="center"
              gap={2}
              paddingBlock={2}
              paddingInlineEnd={2}
              paddingInlineStart={5}
            >
              <div {...stylex.props(styles.title)}>
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  type="label"
                >
                  {header}
                </Text>
              </div>
              <Button
                icon={CloseIcon}
                mode="bleed"
                onClick={handleClose}
                tooltipProps={{content: 'Close'}}
              />
            </HStack>
          </div>
          <VStack padding={5}>{children}</VStack>
        </div>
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
      {...stylex.props(styles.popover)}
      portal
      constrainSize
      content={content}
      open
      referenceElement={referenceElement}
    />
  )
}
