import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {Box, Flex, Icon} from '../../../../../../kit'
import {TextWithTone} from '../../../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  icon: {margin: '-0.4375rem'},
})

export function SearchError() {
  const {t} = useTranslation()

  return (
    <Flex
      alignItems="center"
      aria-live="assertive"
      flexDirection="column"
      flexBasis="0%"
      flexGrow={1}
      gap={3}
      marginY={2}
      padding={4}
    >
      <Box marginBottom={1} flexShrink={0}>
        <Icon icon={WarningOutlineIcon} xstyle={styles.icon} />
      </Box>
      <TextWithTone size={2} tone="critical" weight="medium">
        {t('search.error.unspecified-error-title')}
      </TextWithTone>
      <TextWithTone size={1} tone="critical">
        {t('search.error.unspecified-error-help-description')}
      </TextWithTone>
    </Flex>
  )
}
