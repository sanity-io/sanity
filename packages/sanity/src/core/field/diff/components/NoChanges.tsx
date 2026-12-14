import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {mutedStyles} from '../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  root: {
    flexShrink: 0,
  },
})

/** @internal */
export function NoChanges() {
  const {t} = useTranslation()
  return (
    <VStack gap={3} paddingBlockStart={2} xstyle={styles.root}>
      <Text as="h3" hasCapsize type="label">
        {t('changes.no-changes-title')}
      </Text>
      <Text as="p" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
        {t('changes.no-changes-description')}
      </Text>
    </VStack>
  )
}
