import {CopyIcon} from '@sanity/icons/Copy'
import {Card, Stack} from '@sanity/ui'
import {useTranslation} from 'sanity/i18n'
import {Text, Box, Flex, Button} from 'ui5'

import {visionLocaleNamespace} from '../../i18n'
import {useCopyToClipboard} from '../hooks/useCopyToClipboard'
import {HighlightedCode} from './HighlightedCode'
import * as styles from './redesign.module.css'
import * as themeStyles from './themeTokens.module.css'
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
      animate
      data-testid={`${id}-dialog`}
      header={header}
      id={`${id}-dialog`}
      onClickOutside={onClose}
      onClose={onClose}
      width={2}
    >
      <Box className={themeStyles.themeTokens} padding={4}>
        <Stack gap={4}>
          <Text data-testid={`${id}-source`} muted size={1} as="div" trim={true}>
            {note}
          </Text>
          {warning && warning.tone === 'neutral' && (
            <Text data-testid={warning.testId} muted size={1} as="div" trim={true}>
              {warning.text}
            </Text>
          )}
          {warning && warning.tone !== 'neutral' && (
            <Card border padding={3} radius={2} tone="caution">
              <Text data-testid={warning.testId} size={1} as="div" trim={true} tone="caution">
                {warning.text}
              </Text>
            </Card>
          )}
          {code && (
            <>
              <Card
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
              </Card>
              <Flex justifyContent="flex-end">
                <Button
                  iconStart={CopyIcon}
                  // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                  level="secondary"
                  onClick={() => void copyToClipboard(code, t('vision.export-types.copied'))}
                  text={t('vision.export-types.copy')}
                />
              </Flex>
            </>
          )}
        </Stack>
      </Box>
    </VisionDialog>
  )
}
