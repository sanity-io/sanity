import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {Box, Flex, Icon, VStack} from '../../../../../../../../../../kit'
import {TextWithTone} from '../../../../../../../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'
import {type PaddingProps} from '../../../../common/spacingProps'

const styles = stylex.create({
  icon: {margin: '-0.4375rem'},
})

export function AssetSourceError(props: PaddingProps) {
  const {t} = useTranslation()

  return (
    <Box {...props}>
      <Flex alignItems="flex-start" gap={3}>
        <Box flexShrink={0}>
          <Icon icon={WarningOutlineIcon} xstyle={styles.icon} />
        </Box>
        <VStack gap={4}>
          <TextWithTone size={1} tone="caution" weight="medium">
            {t('search.error.no-valid-asset-source-title')}
          </TextWithTone>
          <TextWithTone size={1} tone="caution">
            {t('search.error.no-valid-asset-source-only-default-description')}
          </TextWithTone>
          <TextWithTone size={1} tone="caution">
            {t('search.error.no-valid-asset-source-check-config-description')}
          </TextWithTone>
        </VStack>
      </Flex>
    </Box>
  )
}
