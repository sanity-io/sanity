import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'

import {ToneIcon} from '../../../ui-components/toneIcon/ToneIcon'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../i18n'

const styles = stylex.create({
  icon: {
    display: 'inline-flex',
    fontSize: primitives['--sanity-font-text-1-icon-size'],
    lineHeight: 0,
  },
})

/**
 * Marks a variant definition whose conditions are still in the legacy object shape.
 *
 * @internal
 */
export function ConditionsMigrationIndicator(): React.JSX.Element {
  const {t} = useTranslation(variantsLocaleNamespace)
  const message = t('overview.table.needs-migration')

  return (
    <Tooltip content={message} placement="top" portal>
      <span
        {...stylex.props(styles.icon)}
        aria-label={message}
        data-testid="variant-needs-migration"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
        role="img"
        // The icon is the only place this message appears, and the tooltip opens on focus.
        tabIndex={0}
      >
        <ToneIcon icon={WarningOutlineIcon} tone="caution" />
      </span>
    </Tooltip>
  )
}
