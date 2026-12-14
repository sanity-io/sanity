import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import {layoutStyles} from '../../../ui/layout'
import {VISION_SHORTCUTS} from '../../util/shortcuts'
import {PrettifyIcon} from '../PrettifyIcon'
import {VisionTooltip} from '../VisionTooltip'

export interface EditorCornerActionsProps {
  /** Prefixes the buttons' test IDs: `<testIdPrefix>-format`, `<testIdPrefix>-copy` */
  testIdPrefix: string
  /** Accessible label of Format, naming what it formats; Format is left out without it */
  formatLabel?: string
  onFormat?: () => void
  /** Accessible label of Copy, naming what it copies */
  copyLabel: string
  onCopy: () => void
  /** Whether Copy shows a checkmark, labelled Copied, after a copy */
  copied: boolean
}

/**
 * Format and Copy, in the top right corner of an editor. Copy is an icon, and confirms where it
 * was clicked: its copy icon turns into a checkmark, and its label into Copied, for a moment
 */
export function EditorCornerActions(props: EditorCornerActionsProps) {
  const {testIdPrefix, formatLabel, onFormat, copyLabel, onCopy, copied} = props
  const {t} = useTranslation(visionLocaleNamespace)

  return (
    <HStack align="center" gap={1}>
      {formatLabel && onFormat && (
        <VisionTooltip
          content={formatLabel}
          hotkeys={VISION_SHORTCUTS.prettify.keys}
          placement="bottom"
        >
          <Button
            label={t('vision.editor.format')}
            variant="ghost"
            icon={<Icon icon={PrettifyIcon} />}
            size="sm"
            aria-label={formatLabel}
            data-testid={`${testIdPrefix}-format`}
            onClick={onFormat}
          />
        </VisionTooltip>
      )}
      <VisionTooltip
        content={copied ? t('vision.editor.copied') : copyLabel}
        hotkeys={VISION_SHORTCUTS['copy-query'].keys}
        placement="bottom"
      >
        <IconButton
          label={copied ? t('vision.editor.copied') : copyLabel}
          variant="ghost"
          icon={<Icon icon={copied ? CheckmarkIcon : CopyIcon} />}
          size="sm"
          data-copied={copied}
          data-testid={`${testIdPrefix}-copy`}
          onClick={onCopy}
        />
      </VisionTooltip>
      <span {...stylex.props(layoutStyles.visuallyHidden)} aria-live="polite">
        {copied ? t('vision.editor.copied') : ''}
      </span>
    </HStack>
  )
}
