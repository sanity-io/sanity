import {Flex, Text} from '../../../../ui-kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'

/** @internal */
export function NoChanges() {
  const {t} = useTranslation()
  return (
    <Flex gap={3} paddingTop={2} flexDirection="column" flexShrink={0}>
      <Text size={1} weight="medium" as="h3" trim={true}>
        {t('changes.no-changes-title')}
      </Text>
      <Text as="p" size={1} muted trim={true}>
        {t('changes.no-changes-description')}
      </Text>
    </Flex>
  )
}
