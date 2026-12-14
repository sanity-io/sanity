import {getProviderTitle} from '@sanity/access-ui'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Box, Button, Card, Flex, Text} from '../../../../../kit'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton, type MenuButtonProps} from '../../../../../ui-components/menuButton/MenuButton'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {UserAvatar} from '../../../../components/userAvatar/UserAvatar'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useColorSchemeSetValue, useColorSchemeValue} from '../../../colorScheme'
import {useWorkspace} from '../../../workspace'
import {AppearanceMenu} from './ApperanceMenu'
import {LocaleMenu} from './LocaleMenu'
import {LoginProviderLogo} from './LoginProviderLogo'
import {UserMenuAuthAction} from './UserMenuAuthAction'

const AVATAR_SIZE = 33 // avatar size 2, px

const styles = stylex.create({
  menu: {
    maxWidth: 300,
    minWidth: 200,
  },
  avatarBox: {
    minHeight: AVATAR_SIZE,
    minWidth: AVATAR_SIZE,
    position: 'relative',
  },
})

export function UserMenu() {
  const {currentUser} = useWorkspace()
  const scheme = useColorSchemeValue()
  const setScheme = useColorSchemeSetValue()

  const providerTitle = getProviderTitle(currentUser?.provider)

  const {t} = useTranslation()

  const popoverProps: MenuButtonProps['popover'] = useMemo(
    () => ({
      placement: 'bottom',
      portal: true,
      preventOverflow: true,
      scheme: scheme,
      constrainSize: true,
      tone: 'default',
    }),
    [scheme],
  )

  return (
    <MenuButton
      button={
        <Button mode="bleed" padding={0} radius="full">
          <UserAvatar size={1} user="me" />
        </Button>
      }
      id="user-menu"
      menu={
        <Menu className={stylex.props(styles.menu).className} data-testid="user-menu">
          <Card padding={2}>
            <Flex alignItems="center">
              <Tooltip
                disabled={!providerTitle}
                portal
                content={t('user-menu.login-provider', {providerTitle})}
              >
                <Box marginRight={3} xstyle={styles.avatarBox}>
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
          </Card>

          {setScheme && <AppearanceMenu setScheme={setScheme} />}
          <LocaleMenu />

          <UserMenuAuthAction layout="menu" />
        </Menu>
      }
      popover={popoverProps}
    />
  )
}
