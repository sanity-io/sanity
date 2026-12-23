import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {Flex, Icon} from 'ui5'

import {ToneIcon} from '../../../../ui-components/toneIcon/ToneIcon'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {releasesLocaleNamespace} from '../../i18n'

/** Shown in a slot the studio configures when the release documents it needs failed to load. */
export function ReleaseCustomDataError(): React.JSX.Element {
  const {t} = useTranslation(releasesLocaleNamespace)

  return (
    <Flex gap={2} alignItems="center" data-testid="release-custom-data-error">
      <Icon
        size={1}
        style={{margin: '-0.375rem'}}
        icon={<ToneIcon icon={ErrorOutlineIcon} tone="critical" />}
      />
      <TextWithTone size={1} tone="critical">
        {t('dashboard.details.custom-data-error')}
      </TextWithTone>
    </Flex>
  )
}
