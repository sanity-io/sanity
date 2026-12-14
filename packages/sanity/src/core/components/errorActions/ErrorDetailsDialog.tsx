import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
// oxlint-disable-next-line no-restricted-imports -- the ui-components Dialog calls `useTranslation`, which suspends the crash screen
import {Box, Code, Dialog, Flex, Text, VStack} from '@sanity/ui'
import {type SyntheticEvent, useCallback, useId, useMemo, useState} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {dialog, dialogContent, dialogFooter} from '../../../ui-components/dialog/Dialog.css'
import {toneClassName} from '../../../ui-components/tones/tones'
import {detailsCode} from './ErrorDetailsDialog.css'
import {strings} from './strings'
import {stringifyErrorDetails, useCopyErrorDetails} from './useCopyErrorDetails'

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
  // React can unmount and mount the dialog again (StrictMode in development): its cleanup closes
  // the dialog, and the `close` event arrives after the dialog opened again. A dialog that closes
  // for real is not open anymore.
  const handleClose = useCallback(
    (event: SyntheticEvent<HTMLDialogElement>) => {
      if (!event.currentTarget.open) onClose()
    },
    [onClose],
  )

  // `@sanity/ui`'s own close button of the header is labelled "Close", like the footer button
  // that closes the dialog with the same words. It keeps the label `@sanity/ui` 4's dialog gave it.
  const labelHeaderCloseButton = useCallback((element: HTMLDialogElement | null) => {
    element
      ?.querySelector(':scope > :first-child > button')
      ?.setAttribute('aria-label', strings['error-details-dialog.close-icon'])
  }, [])

  return (
    // This is not the ui-components Dialog: that one calls `useTranslation`, and on the root crash
    // screen (under `FallbackLocaleProvider`) that suspends until the studio strings load,
    // replacing the crash screen with a loading block. It draws the same frame, with the classes
    // of the ui-components Dialog.
    <Dialog
      className={dialog}
      id={`error-details-dialog-${id}`}
      data-testid="error-details-dialog"
      header={strings['error-details-dialog.header']}
      onClose={handleClose}
      open
      ref={labelHeaderCloseButton}
      size={2}
    >
      <Dialog.Content className={dialogContent}>
        <Box padding={4}>
          <VStack gap={4}>
            <Text size={1} muted as="p" trim={true}>
              {strings['error-details-dialog.description']}
            </Text>
            {details === undefined ? (
              <Text size={1} as="p" trim={true}>
                {strings['error-details-dialog.serialize-failed']}
              </Text>
            ) : (
              <Box border className={toneClassName('transparent')} overflow="hidden" radius={2}>
                <Box maxHeight="50vh" overflow="auto" padding={4}>
                  <Code className={detailsCode} data-testid="error-details" size={1}>
                    {details}
                  </Code>
                </Box>
              </Box>
            )}
          </VStack>
        </Box>
      </Dialog.Content>
      <Dialog.Footer className={dialogFooter}>
        <Flex gap={3} justifyContent="flex-end" padding={3} alignItems="center">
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
        </Flex>
      </Dialog.Footer>
    </Dialog>
  )
}
