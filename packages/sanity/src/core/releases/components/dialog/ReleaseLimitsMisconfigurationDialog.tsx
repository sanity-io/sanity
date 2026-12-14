import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {useCallback} from 'react'

import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {useTranslation} from '../../../i18n/hooks/useTranslation'

interface ReleaseLimitsMisconfigurationDialogProps {
  onClose: () => void
}

export function ReleaseLimitsMisconfigurationDialog(
  props: ReleaseLimitsMisconfigurationDialogProps,
) {
  const {onClose} = props
  const {t} = useTranslation()

  const handleContactSupport = useCallback(() => {
    window.open('https://www.sanity.io/contact/support', '_blank', 'noopener,noreferrer')
    onClose()
  }, [onClose])

  return (
    <Dialog
      id="releases-misconfiguration-dialog"
      header={t('releases.upsell.misconfiguration.header')}
      width={1}
      onClose={onClose}
      footer={{
        confirmButton: {
          text: t('releases.upsell.misconfiguration.contact-support'),
          onClick: handleContactSupport,
          tone: 'primary',
        },
      }}
    >
      <VStack gap={5}>
        <Text as="div" hasCapsize>
          {t('releases.upsell.misconfiguration.message')}
        </Text>
      </VStack>
    </Dialog>
  )
}
