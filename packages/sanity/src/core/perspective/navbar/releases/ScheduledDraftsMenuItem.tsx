import {CalendarIcon} from '@sanity/icons/Calendar'
import {useTelemetry} from '@sanity/telemetry/react'
import {type ComponentProps, type ComponentType, useCallback} from 'react'
import {useIntentLink} from 'sanity/router'

import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {FEATURES, useFeatureEnabled} from '../../../hooks/useFeatureEnabled'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {NavigatedToScheduledDrafts} from '../../../releases/__telemetry__/navigation.telemetry'
import {useScheduledDraftsEnabled} from '../../../singleDocRelease/hooks/useScheduledDraftsEnabled'
import {RELEASES_SCHEDULED_DRAFTS_INTENT} from '../../../singleDocRelease/plugin'
import {useWorkspace} from '../../../studio/workspace'

export const ScheduledDraftsMenuItem: ComponentType<{
  /** Replaces the default label. The variants beta's menu uses its own copy. */
  text?: string
  /** Trailing icon, such as the arrow that says the link leaves the menu for another page. */
  iconRight?: ComponentProps<typeof MenuItem>['iconRight']
  /** Replaces the calendar; `null` drops it, when a heading above already names the dimension. */
  icon?: ComponentProps<typeof MenuItem>['icon'] | null
}> = ({icon, iconRight, text}) => {
  const {t} = useTranslation()
  const telemetry = useTelemetry()
  const isScheduledDraftsEnabled = useScheduledDraftsEnabled()
  const {enabled: isSingleDocReleaseEnabled} = useFeatureEnabled(FEATURES.singleDocRelease)
  const {
    document: {
      drafts: {enabled: isDraftModelEnabled},
    },
  } = useWorkspace()

  const logNavigationTelemetry = useCallback(() => {
    telemetry.log(NavigatedToScheduledDrafts, {source: 'menu'})
  }, [telemetry])

  const {href, onClick} = useIntentLink({
    intent: RELEASES_SCHEDULED_DRAFTS_INTENT,
    params: {view: 'drafts'},
    onClick: logNavigationTelemetry,
  })

  if (!isScheduledDraftsEnabled || !isSingleDocReleaseEnabled || !isDraftModelEnabled) return null

  return (
    <MenuItem
      as="a"
      href={href}
      onClick={onClick}
      icon={icon === null ? undefined : (icon ?? CalendarIcon)}
      iconRight={iconRight}
      text={text ?? t('release.menu.scheduled-drafts')}
      data-testid="scheduled-drafts-menu-item"
    />
  )
}
