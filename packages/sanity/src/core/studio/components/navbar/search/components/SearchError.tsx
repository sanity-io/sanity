import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {TextWithTone} from '../../../../../components/textWithTone/TextWithTone'
import {iconSizeStyles, iconToneStyles} from '../../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  root: {
    flexBasis: '0%',
    flexGrow: 1,
    marginBlock: '8px',
  },
  icon: {
    flexShrink: 0,
    marginBottom: '4px',
  },
})

export function SearchError() {
  const {t} = useTranslation()

  return (
    <VStack align="center" aria-live="assertive" gap={3} padding={5} xstyle={styles.root}>
      <div {...stylex.props(styles.icon)}>
        <Icon icon={WarningOutlineIcon} xstyle={[iconSizeStyles.size2, iconToneStyles.default]} />
      </div>
      <TextWithTone size={2} tone="critical" weight="medium">
        {t('search.error.unspecified-error-title')}
      </TextWithTone>
      <TextWithTone size={1} tone="critical">
        {t('search.error.unspecified-error-help-description')}
      </TextWithTone>
    </VStack>
  )
}
