import {Code} from '@astryxdesign/core/Code'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {HStack} from '@astryxdesign/core/HStack'
import {InternationalizationProvider} from '@astryxdesign/core/i18n'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useId, useMemo, useState} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {strings} from './strings'
import {stringifyErrorDetails, useCopyErrorDetails} from './useCopyErrorDetails'

const styles = stylex.create({
  header: {
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: semantic['--sanity-color-surface-default-border'],
    flex: 'none',
    padding: primitives['--sanity-space-3'],
  },
  body: {
    boxSizing: 'border-box',
    flex: '1 1 auto',
    minHeight: 'min-content',
    overflow: 'auto',
    paddingInline: primitives['--sanity-space-4'],
    paddingTop: primitives['--sanity-space-4'],
  },
  footer: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: semantic['--sanity-color-surface-default-border'],
    flex: 'none',
  },
  details: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: semantic['--sanity-color-surface-default-border'],
    borderRadius: primitives['--sanity-radius-2'],
    overflow: 'hidden',
  },
  detailsScroller: {
    boxSizing: 'border-box',
    maxHeight: '50vh',
    overflow: 'auto',
    padding: primitives['--sanity-space-4'],
  },
  code: {
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
  },
})

interface ErrorDetailsDialogProps {
  error: unknown
  eventId?: string | null
  onClose: () => void
}

function tryStringifyErrorDetails(error: unknown, eventId?: string | null): string | undefined {
  try {
    return stringifyErrorDetails({error, eventId})
  } catch (serializeErrorError) {
    console.error(serializeErrorError)
    return undefined
  }
}

// Not looked up from the studio strings, like the rest of this file. It keeps the name of the
// dialog's own close button (Astryx's `@astryx.dialog.close`) what every studio dialog gives it,
// apart from the footer's "Close" button.
const DIALOG_STRING_OVERRIDES = {'en-US': {'@astryx.dialog.close': 'Close dialog'}}

/**
 * Shows the serialized error details next to a button that copies them to the clipboard.
 *
 * @internal
 */
export function ErrorDetailsDialog({error, eventId, onClose}: ErrorDetailsDialogProps) {
  const id = useId()
  const details = useMemo(() => tryStringifyErrorDetails(error, eventId), [error, eventId])
  const [copied, setCopied] = useState(false)
  const handleCopied = useCallback(() => setCopied(true), [])
  const copyErrorDetails = useCopyErrorDetails(error, eventId, handleCopied)

  // This is not the ui-components Dialog: that one calls `useTranslation`, and on the root crash
  // screen (under `FallbackLocaleProvider`) that suspends until the studio strings load,
  // replacing the crash screen with a loading block. The layout below copies its padding and
  // footer.
  return (
    <InternationalizationProvider locale="en-US" overrides={DIALOG_STRING_OVERRIDES}>
      <Dialog
        data-testid="error-details-dialog"
        id={`error-details-dialog-${id}`}
        isOpen
        onOpenChange={(isOpen: boolean) => {
          if (!isOpen) onClose()
        }}
        padding={0}
        width="var(--sanity-container-2)"
      >
        <div {...stylex.props(styles.header)}>
          <DialogHeader
            hasDivider={false}
            onOpenChange={(isOpen: boolean) => {
              if (!isOpen) onClose()
            }}
            title={strings['error-details-dialog.header']}
          />
        </div>
        <div {...stylex.props(styles.body)} data-ui="DialogContent">
          <VStack gap={5}>
            <Text as="p" color="secondary" hasCapsize type="supporting">
              {strings['error-details-dialog.description']}
            </Text>
            {details === undefined ? (
              <Text as="p" color="inherit" hasCapsize type="supporting">
                {strings['error-details-dialog.serialize-failed']}
              </Text>
            ) : (
              <div {...stylex.props(styles.details)}>
                <div {...stylex.props(styles.detailsScroller)}>
                  <Code data-testid="error-details" xstyle={styles.code}>
                    {details}
                  </Code>
                </div>
              </div>
            )}
          </VStack>
        </div>
        <div {...stylex.props(styles.footer)}>
          <HStack align="center" gap={3} justify="end" padding={3}>
            <Button
              disabled={details === undefined}
              icon={copied ? CheckmarkIcon : CopyIcon}
              mode="bleed"
              onClick={copyErrorDetails}
              text={
                copied ? strings['copy-error-details.copied'] : strings['copy-error-details.title']
              }
            />
            <Button onClick={onClose} text={strings['error-details-dialog.close']} tone="primary" />
          </HStack>
        </div>
      </Dialog>
    </InternationalizationProvider>
  )
}
