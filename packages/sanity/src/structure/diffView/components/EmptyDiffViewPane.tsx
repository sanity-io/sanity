import {TransferIcon} from '@sanity/icons/Transfer'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {Icon, Text} from '../../../kit'
import {structureLocaleNamespace} from '../../i18n'
import {emptyDiffViewPaneStyles} from './EmptyDiffViewPane.styles'

/**
 * The next side of the diff view while nothing has been picked to compare with. The picker above
 * it is where the pick happens.
 *
 * @internal
 */
export function EmptyDiffViewPane() {
  const {t} = useTranslation(structureLocaleNamespace)
  return (
    <div
      {...stylex.props(emptyDiffViewPaneStyles.emptyDiffViewPane)}
      data-testid="diff-view-empty-next"
    >
      <Text muted size={3}>
        <Icon icon={TransferIcon} />
      </Text>
      <Text muted size={1}>
        {t('compare-versions.empty.description')}
      </Text>
    </div>
  )
}
