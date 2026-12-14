import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import {useEffect, useState} from 'react'
import {
  Button,
  IconButton,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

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
      aria-label={label}
      data-copied={copiedAt !== null}
      data-testid={testId}
      disabled={disabled}
      icon={icon}
      // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
      level="tertiary"
      onClick={() => void handleClick()}
      tabIndex={tabIndex}
    />
  ) : (
    <Button
      padding={2}
      data-copied={copiedAt !== null}
      data-testid={testId}
      disabled={disabled}
      iconStart={icon}
      // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
      level="secondary"
      onClick={() => void handleClick()}
      tabIndex={tabIndex}
      text={label}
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
