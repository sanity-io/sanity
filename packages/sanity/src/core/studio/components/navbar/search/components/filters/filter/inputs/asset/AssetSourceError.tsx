import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {spacePx} from '../../../../../../../../../../ui-components/_shared/space'
import {TextWithTone} from '../../../../../../../../../components/textWithTone/TextWithTone'
import {
  iconSizeStyles,
  iconToneStyles,
} from '../../../../../../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../../../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  icon: {
    flexShrink: 0,
  },
})

interface AssetSourceErrorProps {
  /** A `@sanity/ui` 4 spacing index. */
  padding?: number
}

export function AssetSourceError({padding}: AssetSourceErrorProps) {
  const {t} = useTranslation()

  return (
    <div style={{padding: padding !== undefined ? spacePx(padding) : undefined}}>
      <HStack align="start" gap={3}>
        <div {...stylex.props(styles.icon)}>
          <Icon icon={WarningOutlineIcon} xstyle={[iconSizeStyles.size2, iconToneStyles.default]} />
        </div>
        <VStack gap={5}>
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
      </HStack>
    </div>
  )
}
