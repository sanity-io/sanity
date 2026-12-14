import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {textStyles} from '../../components/textStyles'
import {commentsLocaleNamespace} from '../../i18n'

export function CommentsInspectorError({error}: {error: Error}) {
  const {t} = useTranslation(commentsLocaleNamespace)

  return (
    <VStack padding={2}>
      <StudioCard border paddingX={2} paddingY={3} radius={3} tone="critical">
        <VStack gap={3}>
          <Text as="div" color="inherit" hasCapsize type="label">
            {t('inspector-error.title')}
          </Text>
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={textStyles.muted}>
            {error.message}
          </Text>
        </VStack>
      </StudioCard>
    </VStack>
  )
}
