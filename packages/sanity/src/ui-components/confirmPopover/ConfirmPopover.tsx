import {Text, Flex, Grid, Box} from '@sanity/ui'
/* oxlint-disable @sanity/i18n/no-i18next-import */
import {type ComponentType, type ReactNode, useCallback, useRef} from 'react'
import {useTranslation} from 'react-i18next'

import {Button} from '../button/Button'
import {useClickOutsideEvent} from '../hooks/useClickOutsideEvent'
import {useGlobalKeyDown} from '../hooks/useGlobalKeyDown'
import {useLayer} from '../layer/useLayer'
import {Popover, type PopoverProps} from '../popover/Popover'
import {confirmPopoverContent, confirmPopoverFooter} from './ConfirmPopover.css'

export interface ConfirmPopoverProps {
  cancelButtonIcon?: ReactNode | ComponentType
  cancelButtonText?: string
  confirmButtonIcon?: ReactNode | ComponentType
  confirmButtonText?: string
  message: ReactNode
  onCancel: () => void
  onConfirm: () => void
  open: boolean
  referenceElement: HTMLElement | null
  tone?: 'default' | 'primary' | 'positive' | 'caution' | 'critical' | 'neutral' | 'suggest'
  placement?: PopoverProps['placement']
  fallbackPlacements?: PopoverProps['fallbackPlacements']
}

/**
 * A popover component for inline confirmation dialogs.
 * Follows the same pattern as document action confirm dialogs.
 *
 * @internal
 */
export function ConfirmPopover({
  cancelButtonIcon,
  cancelButtonText,
  confirmButtonIcon,
  confirmButtonText,
  message,
  onCancel,
  onConfirm,
  open,
  referenceElement,
  tone = 'critical',
  placement = 'top',
  fallbackPlacements = ['left', 'bottom'],
}: ConfirmPopoverProps) {
  if (!open) return null

  return (
    <Popover
      content={
        <ConfirmPopoverContent
          cancelButtonIcon={cancelButtonIcon}
          cancelButtonText={cancelButtonText}
          confirmButtonIcon={confirmButtonIcon}
          confirmButtonText={confirmButtonText}
          message={message}
          onCancel={onCancel}
          onConfirm={onConfirm}
          tone={tone}
        />
      }
      constrainSize
      fallbackPlacements={fallbackPlacements}
      open
      placement={placement}
      referenceElement={referenceElement}
    />
  )
}

function ConfirmPopoverContent({
  cancelButtonIcon,
  cancelButtonText,
  confirmButtonIcon,
  confirmButtonText,
  message,
  onCancel,
  onConfirm,
  tone,
}: Omit<ConfirmPopoverProps, 'open' | 'referenceElement' | 'placement' | 'fallbackPlacements'>) {
  const {t} = useTranslation()
  const {isTopLayer} = useLayer()
  const ref = useRef<HTMLDivElement | null>(null)

  const handleGlobalKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !isTopLayer) return
      event.preventDefault()
      event.stopPropagation()
      onCancel()
    },
    [isTopLayer, onCancel],
  )

  useGlobalKeyDown(handleGlobalKeyDown)
  useClickOutsideEvent(isTopLayer && onCancel, () => [ref.current])

  return (
    <Flex className={confirmPopoverContent} flexDirection="column" ref={ref}>
      <Box flexBasis="0%" flexGrow={1} overflow="auto" padding={4}>
        <Text size={1} as="div" trim={true}>
          {message}
        </Text>
      </Box>
      <Box className={confirmPopoverFooter} paddingX={4} paddingY={3}>
        <Grid gridTemplateColumns="repeat(2, minmax(0, 1fr))" gap={2}>
          <Button
            data-testid="confirm-popover-cancel-button"
            icon={cancelButtonIcon}
            onClick={onCancel}
            mode="ghost"
            text={cancelButtonText || t('common.dialog.cancel-button.text')}
          />
          <Button
            data-testid="confirm-popover-confirm-button"
            icon={confirmButtonIcon}
            onClick={onConfirm}
            text={confirmButtonText || t('common.dialog.confirm-button.text')}
            tone={tone}
          />
        </Grid>
      </Box>
    </Flex>
  )
}
