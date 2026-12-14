import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {TransferIcon} from '@sanity/icons/Transfer'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {structureLocaleNamespace} from '../../i18n'

const styles = stylex.create({
  // The next side before anything is picked: the grid cell the next pane would fill, its text centred.
  root: {
    gridArea: 'next-document',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    padding: '2rem',
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    textAlign: 'center',
  },
  icon: {
    width: primitives['--sanity-font-text-3-icon-size'],
    height: primitives['--sanity-font-text-3-icon-size'],
    color: 'var(--card-muted-fg-color)',
  },
})

/**
 * The next side of the diff view while nothing has been picked to compare with. The picker above
 * it is where the pick happens.
 *
 * @internal
 */
export function EmptyDiffViewPane() {
  const {t} = useTranslation(structureLocaleNamespace)
  return (
    <div {...stylex.props(styles.root)} data-testid="diff-view-empty-next">
      <Icon icon={TransferIcon} xstyle={styles.icon} />
      <Text color="secondary" type="supporting">
        {t('compare-versions.empty.description')}
      </Text>
    </div>
  )
}
