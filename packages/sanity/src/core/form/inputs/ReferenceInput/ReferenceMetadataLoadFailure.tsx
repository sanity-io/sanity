import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {AlertStrip} from '../../components/AlertStrip'
import {mutedStyles} from '../arrays/common/typography'

/**
 * Alert strip that shows error encountered while fetching reference metadata, and allowing user
 * to retry the operation.
 *
 * @internal
 */
export function ReferenceMetadataLoadErrorAlertStrip({
  errorMessage,
  onHandleRetry,
}: {
  errorMessage: string
  onHandleRetry: () => void
}) {
  const {t} = useTranslation()
  return (
    <AlertStrip
      padding={1}
      title={t('inputs.reference.metadata-error.title')}
      status="warning"
      data-testid="alert-reference-info-failed"
    >
      <VStack gap={3}>
        <Text as="p" type="supporting" hasCapsize xstyle={mutedStyles.text}>
          {errorMessage}
        </Text>
        <Button
          mode="ghost"
          onClick={onHandleRetry}
          size="large"
          text={t('inputs.reference.metadata-error.retry-button-label')}
          tone="primary"
        />
      </VStack>
    </AlertStrip>
  )
}
