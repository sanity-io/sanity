import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {layoutStyles} from '../../ui/layout'
import {VisionTooltip} from './VisionTooltip'

/** How long the button reads "Copied" after a copy */
export const COPIED_FEEDBACK_MS = 2000

export interface CopyButtonProps {
  /** Accessible label and tooltip, naming what it copies */
  label: string
  /** Resolves whether the text was copied */
  onCopy: () => Promise<boolean>
  disabled?: boolean
  testId?: string
}

/**
 * The icon-only Copy button of a pane header. It confirms the copy where the click happened
 * instead of with a toast: the copy icon turns into a checkmark, and its label into "Copied", for
 * a moment. A visually hidden live region announces that confirmation to screen readers.
 */
export function CopyButton({label, onCopy, disabled, testId = 'vision-copy'}: CopyButtonProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  // When the last copy succeeded, so a second copy while "Copied" shows keeps it longer
  const [copiedAt, setCopiedAt] = useState<number | null>(null)
  useEffect(() => {
    if (copiedAt === null) return undefined
    const timer = setTimeout(() => setCopiedAt(null), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [copiedAt])
  const copied = copiedAt !== null
  const shownLabel = copied ? t('vision.copied') : label

  const handleClick = async () => {
    if (await onCopy()) setCopiedAt(Date.now())
  }

  return (
    <>
      <VisionTooltip content={shownLabel} placement="bottom">
        <IconButton
          label={shownLabel}
          variant="ghost"
          icon={<Icon icon={copied ? CheckmarkIcon : CopyIcon} />}
          size="sm"
          data-copied={copied}
          data-testid={testId}
          isDisabled={disabled}
          onClick={() => void handleClick()}
        />
      </VisionTooltip>
      <span
        {...stylex.props(layoutStyles.visuallyHidden)}
        aria-live="polite"
        data-testid={`${testId}-announcement`}
      >
        {copied ? t('vision.copied') : ''}
      </span>
    </>
  )
}
