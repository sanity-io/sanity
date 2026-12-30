import {type MouseEvent, useEffect, useId, useRef} from 'react'
import {Text, VStack} from 'ui5'

import {Dialog} from '../../../ui-components/dialog/Dialog'
import {useDocumentVisible} from '../../hooks/useDocumentVisible'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {webmcpLocaleNamespace} from '../i18n'
import {type PendingConfirmation} from '../types'
import {details} from './Confirmation.styles.css'
import {ConfirmationDetail} from './ConfirmationDetail'
import {ConfirmationDocument} from './ConfirmationDocument'
import {ConfirmationValue} from './ConfirmationValue'

interface ConfirmationDialogProps {
  confirmation: PendingConfirmation
}

/**
 * Asks the user to confirm. No button has focus when it opens, so that someone who is typing cannot
 * answer by accident.
 *
 * @internal
 */
export const ConfirmationDialog = ({confirmation}: ConfirmationDialogProps) => {
  const {request, markSeen, settle} = confirmation
  const {t} = useTranslation(webmcpLocaleNamespace)
  const id = useId()
  const contentRef = useRef<HTMLDivElement>(null)
  const isVisible = useDocumentVisible()

  useEffect(() => {
    if (isVisible) markSeen()
  }, [isVisible, markSeen])

  useEffect(() => {
    const previous = document.activeElement
    contentRef.current?.focus()
    return () => {
      if (previous instanceof HTMLElement) previous.focus({preventScroll: true})
    }
  }, [])

  const handleConfirm = (event: MouseEvent) => {
    // The second click of a double click may land on the next request
    if (event.detail > 1) return
    settle('approved')
  }

  const introduction =
    request.surface === 'agent' ? t('confirmation.from-agent') : t('confirmation.from-user')

  return (
    <Dialog
      __unstable_autoFocus={false}
      data-testid="webmcp-confirmation"
      footer={{confirmButton: {tone: 'primary', onClick: handleConfirm}}}
      header={request.title}
      id={id}
      onClose={() => settle('declined')}
      width={1}
    >
      <VStack gap={5} ref={contentRef} tabIndex={-1} style={{outline: 'none'}}>
        <Text size={1}>{introduction}</Text>
        <VStack as="dl" className={details} gap={4}>
          {request.document && <ConfirmationDocument document={request.document} />}
          {request.input.map((entry, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- the list never changes
            <ConfirmationDetail key={index} label={entry.title}>
              <ConfirmationValue type={entry.type} value={entry.value} />
            </ConfirmationDetail>
          ))}
        </VStack>
      </VStack>
    </Dialog>
  )
}
