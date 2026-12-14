import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {CopyIcon} from '@sanity/icons/Copy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../i18n'
import {VisionCard} from '../../ui/VisionCard'
import {VisionText} from '../../ui/VisionText'
import {useCopyToClipboard} from '../hooks/useCopyToClipboard'
import {HighlightedCode} from './HighlightedCode'
import * as styles from './redesign.module.css'
import {VisionDialog} from './VisionDialog'

export interface ExportCodeDialogProps {
  /** The dialog's ID, which also prefixes the test IDs of its parts */
  id: string
  header: string
  /** Where the code comes from, above it */
  note: string
  /**
   * Why the code is weaker than it could be, under the note: in a caution card, or as plain
   * muted text when the reason is expected and nothing is wrong (`neutral`)
   */
  warning?: {testId: string; text: string; tone?: 'caution' | 'neutral'}
  /** The generated TypeScript; without it there is only the note */
  code: string | undefined
  onClose: () => void
}

/** Generated TypeScript in a dialog, with a note on where it comes from and a button copying it */
export function ExportCodeDialog({
  id,
  header,
  note,
  warning,
  code,
  onClose,
}: ExportCodeDialogProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const copyToClipboard = useCopyToClipboard()

  return (
    <VisionDialog
      data-testid={`${id}-dialog`}
      header={header}
      id={`${id}-dialog`}
      onClickOutside={onClose}
      onClose={onClose}
      width={2}
    >
      <VStack padding={5}>
        <VStack gap={5}>
          <VisionText data-testid={`${id}-source`} muted size={1} as="div">
            {note}
          </VisionText>
          {warning && warning.tone === 'neutral' && (
            <VisionText data-testid={warning.testId} muted size={1} as="div">
              {warning.text}
            </VisionText>
          )}
          {warning && warning.tone !== 'neutral' && (
            <VisionCard border padding={3} radius={2} tone="caution">
              <VisionText data-testid={warning.testId} size={1} as="div" tone="caution">
                {warning.text}
              </VisionText>
            </VisionCard>
          )}
          {code && (
            <>
              <VisionCard
                border
                className={styles.codeBlock}
                overflow="auto"
                padding={3}
                radius={2}
                tone="transparent"
              >
                <HighlightedCode
                  code={code}
                  data-testid={`${id}-code`}
                  language="typescript"
                  size={1}
                />
              </VisionCard>
              <HStack justify="end">
                <Button
                  label={t('vision.export-types.copy')}
                  variant="secondary"
                  icon={<Icon icon={CopyIcon} />}
                  size="sm"
                  onClick={() => void copyToClipboard(code, t('vision.export-types.copied'))}
                />
              </HStack>
            </>
          )}
        </VStack>
      </VStack>
    </VisionDialog>
  )
}
