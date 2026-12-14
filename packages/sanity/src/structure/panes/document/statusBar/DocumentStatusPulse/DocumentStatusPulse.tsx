import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {type ComponentProps} from 'react'
import {useTranslation} from 'sanity/i18n'

import {TextWithTone} from '../../../../../core/components/textWithTone/TextWithTone'
import {structureLocaleNamespace} from '../../../../i18n'
import {textStyles} from '../../textStyles'
import {AnimatedStatusIcon} from './AnimatedStatusIcon'

type StatusType = 'saved' | 'syncing'
interface ReviewChangesButtonProps {
  status?: StatusType
}

const STATUS_DICTIONARY: Record<
  StatusType,
  {i18nKey: string; tone: ComponentProps<typeof TextWithTone>['tone']}
> = {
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
  const {t} = useTranslation(structureLocaleNamespace)

  if (status !== 'saved' && status !== 'syncing') {
    return null
  }

  const currentStatus = STATUS_DICTIONARY[status]

  return (
    <HStack align="center" gap={2} data-testid="pane-footer-document-status-pulse">
      <TextWithTone size={1} tone={currentStatus.tone}>
        <AnimatedStatusIcon status={status} />
      </TextWithTone>

      <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
        {t(currentStatus.i18nKey)}
      </Text>
    </HStack>
  )
}
