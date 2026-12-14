import {Button} from '@astryxdesign/core/Button'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import {useEffect, useState} from 'react'

import {VisionTooltip} from '../VisionTooltip'

/** How long the button shows its checkmark after a copy */
export const COPIED_FEEDBACK_MS = 1500

export interface CopyResultButtonProps {
  label: string
  disabled?: boolean
  /** Resolves whether the result was copied */
  onCopy: () => Promise<boolean>
  /** Icon only, for a row action. The result bar shows the label as the button text */
  iconOnly?: boolean
  testId?: string
  tabIndex?: number
}

/**
 * Copies from a result and confirms it where the click happened: the copy icon turns into a
 * checkmark for a moment, next to the toast the copy pushes. A document row uses it as an icon,
 * labelled by its tooltip.
 */
export function CopyResultButton({
  label,
  disabled,
  onCopy,
  iconOnly = false,
  testId = 'vision-copy-result',
  tabIndex,
}: CopyResultButtonProps) {
  // When the last copy succeeded, so a second copy while the checkmark shows keeps it longer
  const [copiedAt, setCopiedAt] = useState<number | null>(null)
  useEffect(() => {
    if (copiedAt === null) return undefined
    const timer = setTimeout(() => setCopiedAt(null), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [copiedAt])

  const handleClick = async () => {
    if (await onCopy()) setCopiedAt(Date.now())
  }

  const icon = copiedAt !== null ? CheckmarkIcon : CopyIcon
  const button = iconOnly ? (
    <IconButton
      label={label}
      variant="ghost"
      icon={<Icon icon={icon} />}
      size="sm"
      data-copied={copiedAt !== null}
      data-testid={testId}
      isDisabled={disabled}
      onClick={() => void handleClick()}
      tabIndex={tabIndex}
    />
  ) : (
    <Button
      label={label}
      variant="secondary"
      icon={<Icon icon={icon} />}
      size="sm"
      data-copied={copiedAt !== null}
      data-testid={testId}
      isDisabled={disabled}
      onClick={() => void handleClick()}
      tabIndex={tabIndex}
    />
  )
  return iconOnly ? (
    <VisionTooltip content={label} placement="bottom">
      {button}
    </VisionTooltip>
  ) : (
    button
  )
}
