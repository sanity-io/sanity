import {getProviderTitle} from '@sanity/access-ui'
import {Text, Box, Flex} from '@sanity/ui'
import {useMemo} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton, type MenuButtonProps} from '../../../../../ui-components/menuButton/MenuButton'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {UserAvatar} from '../../../../components/userAvatar/UserAvatar'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useColorSchemeSetValue} from '../../../colorScheme'
import {useWorkspace} from '../../../workspace'
import {AppearanceMenu} from './ApperanceMenu'
import {LocaleMenu} from './LocaleMenu'
import {LoginProviderLogo} from './LoginProviderLogo'
import {avatarBox, avatarButton, menu} from './UserMenu.css'
import {UserMenuAuthAction} from './UserMenuAuthAction'

export function UserMenu() {
  const {currentUser} = useWorkspace()
  const setScheme = useColorSchemeSetValue()

  const providerTitle = getProviderTitle(currentUser?.provider)

  const {t} = useTranslation()

  const popoverProps: MenuButtonProps['popover'] = useMemo(
    () => ({
      placement: 'bottom',
      constrainSize: true,
      tone: 'default',
    }),
    [],
  )

  return (
    <MenuButton
      button={
        <Button className={avatarButton} mode="bleed" radius="full" tooltipProps={null}>
          <UserAvatar size={1} user="me" />
        </Button>
      }
      id="user-menu"
      menu={
        <Menu className={menu} data-testid="user-menu">
          <Box padding={2}>
            <Flex alignItems="center">
              <Tooltip
                disabled={!providerTitle}
                portal
                content={t('user-menu.login-provider', {providerTitle})}
              >
                <Box className={avatarBox} marginRight={3}>
                  <UserAvatar size={2} user="me" />
                  {currentUser?.provider && <LoginProviderLogo provider={currentUser.provider} />}
                </Box>
              </Tooltip>

              <Flex gap={2} flexBasis="0%" flexGrow={1} flexDirection="column">
                <Text size={1} weight="medium" truncate={1} as="div" trim={true}>
                  {currentUser?.name}
                </Text>

                <Text size={1} muted truncate={1} as="div" trim={true}>
                  {currentUser?.email}
                </Text>
              </Flex>
            </Flex>
          </Box>

          {setScheme && <AppearanceMenu setScheme={setScheme} />}
          <LocaleMenu />

          <UserMenuAuthAction layout="menu" />
        </Menu>
      }
      popover={popoverProps}
    />
  )
}
