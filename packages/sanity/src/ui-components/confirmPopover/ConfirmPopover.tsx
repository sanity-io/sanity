/* oxlint-disable @sanity/i18n/no-i18next-import */
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useRef} from 'react'
import {useTranslation} from 'react-i18next'

import {type IconLike} from '../_shared/icon'
import {useClickOutsideEvent, useGlobalKeyDown, useIsTopLayer} from '../_shared/overlayEvents'
import {type Placement} from '../_shared/placement'
import {type StateTone} from '../_shared/tones'
import {Button} from '../button/Button'
import {Popover} from '../popover/Popover'

const styles = stylex.create({
  content: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: '280px',
    maxWidth: '350px',
  },
  message: {
    flexBasis: '0%',
    flexGrow: 1,
    overflow: 'auto',
    padding: primitives['--sanity-space-4'],
  },
  footer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: primitives['--sanity-space-2'],
    paddingInline: primitives['--sanity-space-4'],
    paddingBlock: primitives['--sanity-space-3'],
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: semantic['--sanity-color-surface-default-border'],
  },
})

export interface ConfirmPopoverProps {
  cancelButtonIcon?: IconLike
  cancelButtonText?: string
  confirmButtonIcon?: IconLike
  confirmButtonText?: string
  message: ReactNode
  onCancel: () => void
  onConfirm: () => void
  open: boolean
  referenceElement: HTMLElement | null
  tone?: StateTone
  placement?: Placement
  fallbackPlacements?: Placement[]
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
      portal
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
  const isTopLayer = useIsTopLayer()
  const ref = useRef<HTMLDivElement | null>(null)

  // The innermost overlay owns Escape: this one claims the press before the dialog it may sit in
  // hears it, so one press closes the confirmation and the next one the dialog
  useGlobalKeyDown(
    (event) => {
      if (event.key !== 'Escape' || !isTopLayer || event.defaultPrevented) return
      event.preventDefault()
      onCancel()
    },
    {capture: true},
  )
  useClickOutsideEvent(isTopLayer && onCancel, () => [ref.current])

  return (
    <div {...stylex.props(styles.content)} ref={ref}>
      <div {...stylex.props(styles.message)}>
        <Text type="supporting" display="block">
          {message}
        </Text>
      </div>
      <div {...stylex.props(styles.footer)}>
        <Button
          data-testid="confirm-popover-cancel-button"
          icon={cancelButtonIcon}
          mode="ghost"
          onClick={onCancel}
          text={cancelButtonText || t('common.dialog.cancel-button.text')}
        />
        <Button
          data-testid="confirm-popover-confirm-button"
          icon={confirmButtonIcon}
          onClick={onConfirm}
          text={confirmButtonText || t('common.dialog.confirm-button.text')}
          tone={tone}
        />
      </div>
    </div>
  )
}
