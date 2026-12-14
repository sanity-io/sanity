import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {getProviderTitle} from '@sanity/access-ui'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton, type MenuButtonProps} from '../../../../../ui-components/menuButton/MenuButton'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../../astryx'
import {UserAvatar} from '../../../../components/userAvatar/UserAvatar'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useColorSchemeSetValue, useColorSchemeValue} from '../../../colorScheme'
import {useWorkspace} from '../../../workspace'
import {layoutStyles} from '../layoutStyles'
import {AppearanceMenu} from './ApperanceMenu'
import {LocaleMenu} from './LocaleMenu'
import {LoginProviderLogo} from './LoginProviderLogo'
import {UserMenuAuthAction} from './UserMenuAuthAction'

const AVATAR_BUTTON_STYLE = {padding: 0} as const

const styles = stylex.create({
  menu: {
    maxWidth: '300px',
    minWidth: '200px',
  },
  avatar: {
    marginInlineEnd: primitives['--sanity-space-3'],
    minHeight: primitives['--sanity-size-avatar-2'],
    minWidth: primitives['--sanity-size-avatar-2'],
    position: 'relative',
  },
  details: {
    flexBasis: '0%',
    flexGrow: 1,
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
        <Button mode="bleed" radius="full" style={AVATAR_BUTTON_STYLE} tooltipProps={null}>
          <UserAvatar size={1} user="me" />
        </Button>
      }
      id="user-menu"
      menu={
        <Menu data-testid="user-menu" {...stylex.props(styles.menu)}>
          <StudioCard padding={2}>
            <HStack align="center" xstyle={layoutStyles.shrinkable}>
              <Tooltip
                disabled={!providerTitle}
                portal
                content={t('user-menu.login-provider', {providerTitle})}
              >
                <div {...stylex.props(layoutStyles.shrinkable, styles.avatar)}>
                  <UserAvatar size={2} user="me" />
                  {currentUser?.provider && <LoginProviderLogo provider={currentUser.provider} />}
                </div>
              </Tooltip>

              <VStack gap={2} xstyle={[layoutStyles.shrinkable, styles.details]}>
                <Text as="div" hasCapsize hasTruncateTooltip={false} maxLines={1} type="label">
                  {currentUser?.name}
                </Text>

                <Text as="div" hasCapsize hasTruncateTooltip={false} maxLines={1} type="supporting">
                  {currentUser?.email}
                </Text>
              </VStack>
            </HStack>
          </StudioCard>

          {setScheme && <AppearanceMenu setScheme={setScheme} />}
          <LocaleMenu />

          <UserMenuAuthAction layout="menu" />
        </Menu>
      }
      popover={popoverProps}
    />
  )
}
