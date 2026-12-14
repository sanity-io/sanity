import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddUserIcon} from '@sanity/icons/AddUser'
import {UsersIcon} from '@sanity/icons/Users'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useState} from 'react'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {MenuButton, type MenuButtonProps} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {StatusButton} from '../../../../components/StatusButton'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useGlobalPresence} from '../../../../store/presence/useGlobalPresence'
import {useColorSchemeValue} from '../../../colorScheme'
import {useEnvAwareSanityWebsiteUrl} from '../../../hooks/useEnvAwareSanityWebsiteUrl'
import {useWorkspace} from '../../../workspace'
import {layoutStyles} from '../layoutStyles'
import {useCanInviteProjectMembers} from '../useCanInviteMembers'
import {PresenceMenuItem} from './PresenceMenuItem'

const styles = stylex.create({
  menu: {
    maxWidth: '260px',
  },
  empty: {
    padding: primitives['--sanity-space-3'],
  },
  footer: {
    backgroundColor: 'var(--card-bg-color)',
    bottom: 0,
    position: 'sticky',
  },
})

export function PresenceMenu() {
  const presence = useGlobalPresence()
  const {projectId} = useWorkspace()
  const scheme = useColorSchemeValue()
  const {t} = useTranslation()
  const hasPresence = presence.length > 0

  const [open, setOpen] = useState(false)

  const canInviteMembers = useCanInviteProjectMembers({
    // Only enable the permission check when the menu is open
    // to prevent unnecessary requests to the server.
    enabled: open,
  })

  /**
   * This id is used as a workaround to keep focus on the selected menu item
   * when the list of users in the menu is updated
   */
  const [focusedId, setFocusedId] = useState<string>()

  const handleItemFocus = useCallback((id: string) => {
    setFocusedId(id)
  }, [])

  const handleClearFocusedItem = useCallback(() => {
    setFocusedId('')
  }, [])

  const handleClose = useCallback(() => {
    setFocusedId('')
  }, [])

  const button = useMemo(() => {
    return (
      <StatusButton
        icon={UsersIcon}
        aria-label={t('presence.aria-label')}
        mode="bleed"
        tone={hasPresence ? 'positive' : undefined}
        tooltipProps={{
          content: t('presence.tooltip-content'),
        }}
      />
    )
  }, [hasPresence, t])

  const popoverProps = useMemo(
    (): MenuButtonProps['popover'] => ({
      constrainSize: true,
      fallbackPlacements: ['bottom'],
      placement: 'bottom',
      portal: true,
      scheme: scheme,
      tone: 'default',
    }),
    [scheme],
  )

  const envAwareWebsiteUrl = useEnvAwareSanityWebsiteUrl()
  return (
    <MenuButton
      button={button}
      aria-label={t('presence.aria-label')}
      id="global-presence-menu"
      onOpen={() => setOpen(true)}
      menu={
        <Menu {...stylex.props(styles.menu)}>
          {hasPresence &&
            presence.map((item) => (
              <PresenceMenuItem
                key={item.user.id}
                focused={focusedId === item.user.id}
                onFocus={handleItemFocus}
                locations={item.locations}
                user={item.user}
              />
            ))}

          {!hasPresence && (
            <div {...stylex.props(layoutStyles.shrinkable, styles.empty)}>
              <VStack gap={3} xstyle={layoutStyles.shrinkable}>
                <Text as="div" hasCapsize type="label">
                  {t('presence.no-one-else-title')}
                </Text>

                <Text as="div" hasCapsize type="supporting">
                  {t('presence.no-one-else-description')}
                </Text>
              </VStack>
            </div>
          )}

          {canInviteMembers && (
            <VStack gap={1} xstyle={[layoutStyles.shrinkable, styles.footer]}>
              <MenuDivider />

              <MenuItem<'a'>
                as="a"
                href={`${envAwareWebsiteUrl}/manage/project/${projectId}/members?invite=true`}
                icon={AddUserIcon}
                onFocus={handleClearFocusedItem}
                rel="noopener noreferrer"
                target="_blank"
                text={t('presence.action.manage-members')}
              />
            </VStack>
          )}
        </Menu>
      }
      onClose={handleClose}
      popover={popoverProps}
    />
  )
}
