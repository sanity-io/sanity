import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import * as stylex from '@stylexjs/stylex'

import {spacePx} from '../../../../../../../../ui-components/_shared/space'
import {TextWithTone} from '../../../../../../../components/textWithTone/TextWithTone'
import {
  iconSizeStyles,
  iconToneStyles,
} from '../../../../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  icon: {
    flexShrink: 0,
  },
})

interface FilterErrorProps {
  /** A `@sanity/ui` 4 spacing index. */
  padding?: number
}

export function FilterError({padding}: FilterErrorProps) {
  const {t} = useTranslation()

  return (
    <div style={{padding: padding !== undefined ? spacePx(padding) : undefined}}>
      <HStack align="start" gap={3}>
        <div {...stylex.props(styles.icon)}>
          <Icon icon={ErrorOutlineIcon} xstyle={[iconSizeStyles.size2, iconToneStyles.default]} />
        </div>
        <VStack gap={5}>
          <TextWithTone size={1} tone="critical" weight="medium">
            {t('search.error.display-filter-title')}
          </TextWithTone>
          <TextWithTone size={1} tone="critical">
            {t('search.error.display-filter-description')}
          </TextWithTone>
        </VStack>
      </HStack>
    </div>
  )
}
