import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'

import {ToneIcon} from '../../../ui-components/toneIcon/ToneIcon'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {Icon} from '../../../ui-kit'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../i18n'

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
      <Icon
        aria-label={message}
        data-testid="variant-needs-migration"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
        role="img"
        size={1}
        // The icon is the only place this message appears, and the tooltip opens on focus.
        tabIndex={0}
        icon={<ToneIcon icon={WarningOutlineIcon} tone="caution" />}
      />
    </Tooltip>
  )
}
