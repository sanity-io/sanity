import {type ElementType, type HTMLProps, type ReactNode, type RefAttributes} from 'react'
import {useTranslation} from 'react-i18next'

import {
  Box,
  type BoxProps,
  Button as KitButton,
  type ButtonProps as KitButtonProps,
  Dialog as KitDialog,
  type DialogProps as KitDialogProps,
  Flex,
  Text,
} from '../../kit'

/** @internal */
export type DialogProps = Pick<
  KitDialogProps,
  | '__unstable_autoFocus'
  | '__unstable_hideCloseButton'
  | 'animate'
  | 'contentRef'
  | 'header'
  | 'id'
  | 'onActivate'
  | 'onClickOutside'
  | 'onClose'
  | 'portal'
  | 'position'
  | 'scheme'
  | 'width'
  | 'xstyle'
> & {
  /**
   * Dialog body height.
   * Set this to '100%' if you want overflow body content to be contained
   * and not trigger dynamic border visibility.
   */
  bodyHeight?: BoxProps['height']
  children?: ReactNode
  zOffset?: number
  footer?: {
    cancelButton?: Omit<KitButtonProps<ElementType>, 'fontSize' | 'padding'>
    confirmButton?: Omit<KitButtonProps<ElementType>, 'fontSize' | 'padding'>
    /**
     * Description to be displayed side by side with the buttons.
     */
    description?: string
  }
  /**
   * If enabled, removes all default padding from dialog content.
   */
  padding?: boolean
}

/**
 * Customized Studio kit <Dialog> that enforces an opinionated footer layout with a max of two buttons (confirm and cancel).
 *
 * @internal
 */
export function Dialog({
  ref,
  animate = true,
  bodyHeight,
  children,
  footer,
  padding = true,
  zOffset,
  ...props
}: DialogProps &
  Pick<HTMLProps<HTMLDivElement>, 'className' | 'onDragEnter' | 'onDrop'> &
  RefAttributes<HTMLDivElement>) {
  const {t} = useTranslation()

  return (
    <KitDialog
      {...props}
      animate={animate}
      closeButtonLabel={t('announcement.dialog.close-label')}
      zOffset={zOffset}
      ref={ref}
      footer={
        (footer?.confirmButton || footer?.cancelButton) && (
          <Flex gap={3} justifyContent="flex-end" alignItems="center">
            {footer?.description && (
              <Box flexBasis="0%" flexGrow={1} paddingLeft={1}>
                <Text size={1} muted as="div" trim={true}>
                  {footer.description}
                </Text>
              </Box>
            )}
            {props.onClose && (
              <KitButton
                mode="bleed"
                padding={2}
                text={t('common.dialog.cancel-button.text')}
                tone="default"
                onClick={props.onClose}
                data-testid="cancel-button"
                {...footer.cancelButton}
              />
            )}
            {footer.confirmButton && (
              <KitButton
                mode="default"
                padding={2}
                text={t('common.dialog.confirm-button.text')}
                tone="critical"
                data-testid="confirm-button"
                {...footer.confirmButton}
              />
            )}
          </Flex>
        )
      }
    >
      <Box
        height={bodyHeight}
        //  oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals
        minHeight={bodyHeight === undefined ? 'min-content' : undefined}
        padding={padding ? 4 : 0}
      >
        {children}
      </Box>
    </KitDialog>
  )
}
