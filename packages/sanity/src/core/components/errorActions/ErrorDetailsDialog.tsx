import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CopyIcon} from '@sanity/icons/Copy'
import {useCallback, useId, useMemo, useState} from 'react'

import {Box, Card, Code, Dialog, Flex, Text, VStack} from '../../../kit'
import {Button} from '../../../ui-components/button/Button'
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

  return (
    // This is not the ui-components Dialog: that one calls `useTranslation`, and on the root crash
    // screen (under `FallbackLocaleProvider`) that suspends until the studio strings load,
    // replacing the crash screen with a loading block. The kit Dialog only does when its close
    // button has no `closeButtonLabel`. The layout below copies the wrapper's padding and footer.
    <Dialog
      closeButtonLabel={strings['error-details-dialog.close-button.aria-label']}
      id={`error-details-dialog-${id}`}
      data-testid="error-details-dialog"
      header={strings['error-details-dialog.header']}
      onClose={onClose}
      onClickOutside={onClose}
      width={2}
      animate
      footer={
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
      }
    >
      <Box paddingX={4} paddingTop={4}>
        <VStack gap={4}>
          <Text size={1} muted as="p" trim={true}>
            {strings['error-details-dialog.description']}
          </Text>
          {details === undefined ? (
            <Text size={1} as="p" trim={true}>
              {strings['error-details-dialog.serialize-failed']}
            </Text>
          ) : (
            <Card border radius={2} overflow="hidden" tone="transparent">
              <Box padding={4} overflow="auto" style={{maxHeight: '50vh'}}>
                <Code
                  size={1}
                  data-testid="error-details"
                  style={{whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'}}
                >
                  {details}
                </Code>
              </Box>
            </Card>
          )}
        </VStack>
      </Box>
    </Dialog>
  )
}
