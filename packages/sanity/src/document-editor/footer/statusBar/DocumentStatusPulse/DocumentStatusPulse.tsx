import {type ButtonTone} from '@sanity/ui'
import {useTranslation} from 'sanity/i18n'
import {Text, Flex, Icon} from 'ui5'

import {TextWithTone} from '../../../../core/components/textWithTone/TextWithTone'
import {documentEditorLocaleNamespace} from '../../../../core/i18n/localeNamespaces'
import {AnimatedStatusIcon} from './AnimatedStatusIcon'

type StatusType = 'saved' | 'syncing'
interface ReviewChangesButtonProps {
  status?: StatusType
}

const STATUS_DICTIONARY: Record<StatusType, {i18nKey: string; tone: ButtonTone}> = {
  saved: {
    i18nKey: 'status-bar.document-status-pulse.status.saved.text',
    tone: 'positive',
  },
  syncing: {
    i18nKey: 'status-bar.document-status-pulse.status.syncing.text',
    tone: 'default',
  },
}

export const DocumentStatusPulse = (props: ReviewChangesButtonProps) => {
  const {status} = props
  const {t} = useTranslation(documentEditorLocaleNamespace)

  if (status !== 'saved' && status !== 'syncing') {
    return null
  }

  const currentStatus = STATUS_DICTIONARY[status]

  return (
    <Flex alignItems="center" gap={2} data-testid="pane-footer-document-status-pulse">
      <TextWithTone size={1} tone={currentStatus.tone}>
        <Icon
          icon={<AnimatedStatusIcon status={status} />}
          size={1}
          style={{color: 'inherit', margin: '-0.375rem'}}
        />
      </TextWithTone>

      <Text muted size={1} as="div" trim={true}>
        {t(currentStatus.i18nKey)}
      </Text>
    </Flex>
  )
}
