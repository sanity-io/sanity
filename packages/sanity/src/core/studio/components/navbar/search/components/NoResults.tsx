import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {mutedStyles} from '../../../../../form/inputs/arrays/common/typography'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  container: {
    marginInline: 'auto',
    maxWidth: primitives['--sanity-container-0'],
    width: '100%',
  },
})

export function NoResults() {
  const {t} = useTranslation()

  return (
    <div {...stylex.props(styles.container)}>
      <VStack aria-live="assertive" gap={5} paddingBlock={8} paddingInline={5}>
        <Text as="div" hasCapsize justify="center" type="label" xstyle={mutedStyles.text}>
          {t('search.no-results-title')}
        </Text>
        <Text as="div" hasCapsize justify="center" type="supporting" xstyle={mutedStyles.text}>
          {t('search.no-results-help-description')}
        </Text>
      </VStack>
    </div>
  )
}
