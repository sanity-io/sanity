import {CalendarIcon} from '@sanity/icons/Calendar'
import {useTelemetry} from '@sanity/telemetry/react'
import {type ComponentProps, type ComponentType, useCallback} from 'react'
import {useIntentLink} from 'sanity/router'

import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {NavigatedToReleasesOverview} from '../../../releases/__telemetry__/navigation.telemetry'
import {RELEASES_INTENT} from '../../../releases/plugin'

export const ViewContentReleasesMenuItem: ComponentType<{
  /** Replaces the default label. The variants beta's menu uses its own copy. */
  text?: string
  /** Trailing icon, such as the arrow that says the link leaves the menu for another page. */
  iconRight?: ComponentProps<typeof MenuItem>['iconRight']
  /** Replaces the calendar, such as with an empty icon when a heading names the dimension. */
  icon?: ComponentProps<typeof MenuItem>['icon']
}> = ({icon, iconRight, text}) => {
  const {t} = useTranslation()
  const telemetry = useTelemetry()

  const logNavigationTelemetry = useCallback(() => {
    telemetry.log(NavigatedToReleasesOverview, {source: 'menu'})
  }, [telemetry])

  const {href, onClick} = useIntentLink({
    intent: RELEASES_INTENT,
    params: {source: 'menu'},
    onClick: logNavigationTelemetry,
  })

  return (
    <MenuItem
      as="a"
      href={href}
      onClick={onClick}
      icon={icon ?? CalendarIcon}
      iconRight={iconRight}
      text={text ?? t('release.menu.view-releases')}
      data-testid="view-content-releases-menu-item"
    />
  )
}
