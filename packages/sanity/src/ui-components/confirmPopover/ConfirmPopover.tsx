/* oxlint-disable @sanity/i18n/no-i18next-import */
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type ReactNode, useCallback, useRef} from 'react'
import {useTranslation} from 'react-i18next'

import {
  Box,
  Button as KitButton,
  Flex,
  Grid,
  Popover as KitPopover,
  type PopoverProps as KitPopoverProps,
  Text,
  useClickOutsideEvent,
  useGlobalKeyDown,
  useLayer,
} from '../../kit'

const styles = stylex.create({
  content: {
    minWidth: 280,
    maxWidth: 350,
  },
  footer: {
    borderTopColor: 'var(--card-border-color)',
    borderTopStyle: 'solid',
    borderTopWidth: 1,
  },
})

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
  placement?: KitPopoverProps['placement']
  fallbackPlacements?: KitPopoverProps['fallbackPlacements']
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
    <KitPopover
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
      preventOverflow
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
      if (event.key === 'Escape' && isTopLayer) onCancel()
    },
    [isTopLayer, onCancel],
  )

  useGlobalKeyDown(handleGlobalKeyDown)
  useClickOutsideEvent(isTopLayer && onCancel, () => [ref.current])

  return (
    <Flex flexDirection="column" ref={ref} xstyle={styles.content}>
      <Box flexBasis="0%" flexGrow={1} overflow="auto" padding={4}>
        <Text size={1} as="div" trim={true}>
          {message}
        </Text>
      </Box>
      <Box paddingX={4} paddingY={3} xstyle={styles.footer}>
        <Grid gridTemplateColumns="repeat(2, minmax(0, 1fr))" gap={2}>
          <KitButton
            data-testid="confirm-popover-cancel-button"
            icon={cancelButtonIcon}
            onClick={onCancel}
            mode="ghost"
            padding={2}
            text={cancelButtonText || t('common.dialog.cancel-button.text')}
          />
          <KitButton
            data-testid="confirm-popover-confirm-button"
            icon={confirmButtonIcon}
            onClick={onConfirm}
            padding={2}
            text={confirmButtonText || t('common.dialog.confirm-button.text')}
            tone={tone}
          />
        </Grid>
      </Box>
    </Flex>
  )
}
