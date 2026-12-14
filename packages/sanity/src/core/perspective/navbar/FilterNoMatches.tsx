import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'

import {useTranslation} from '../../i18n/hooks/useTranslation'

const styles = stylex.create({
  // With variants, 4px top like the menu lists, so the message is 8px below the search field as
  // the first row is
  root: {
    paddingBlockEnd: 8,
    paddingBlockStart: 0,
    paddingInline: 12,
  },
  withVariants: {
    paddingBlockStart: 4,
  },
  message: {
    padding: 8,
  },
})

export function FilterNoMatches(props: {filter: string; variantsEnabled?: boolean}) {
  const {t} = useTranslation()

  return (
    <div {...stylex.props(styles.root, props.variantsEnabled && styles.withVariants)}>
      <div data-testid="perspective-filter-no-matches" {...stylex.props(styles.message)}>
        <Text color="secondary" type="supporting">
          {t('navbar.filter.no-matches', {filter: props.filter})}
        </Text>
      </div>
    </div>
  )
}
