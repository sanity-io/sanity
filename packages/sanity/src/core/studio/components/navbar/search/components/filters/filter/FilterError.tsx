import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'

import {Box, Flex, Icon, VStack} from '../../../../../../../../kit'
import {TextWithTone} from '../../../../../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'
import {type PaddingProps} from '../../common/spacingProps'

const styles = stylex.create({
  icon: {margin: '-0.4375rem'},
})

export function FilterError(props: PaddingProps) {
  const {t} = useTranslation()

  return (
    <Box {...props}>
      <Flex alignItems="flex-start" gap={3}>
        <Box flexShrink={0}>
          <Icon icon={ErrorOutlineIcon} xstyle={styles.icon} />
        </Box>
        <VStack gap={4}>
          <TextWithTone size={1} tone="critical" weight="medium">
            {t('search.error.display-filter-title')}
          </TextWithTone>
          <TextWithTone size={1} tone="critical">
            {t('search.error.display-filter-description')}
          </TextWithTone>
        </VStack>
      </Flex>
    </Box>
  )
}
