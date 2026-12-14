import {CloseIcon} from '@sanity/icons/Close'
import {Text, Box, Flex, VStack} from '@sanity/ui'
import {AnimatePresence, motion, type Transition, type Variants} from 'motion/react'
import {type CSSProperties, type KeyboardEvent, memo, useCallback, useMemo} from 'react'
import TrapFocus, {type ReactFocusLockProps} from 'react-focus-lock'

import {Button} from '../../../../../ui-components/button/Button'
import {Layer} from '../../../../../ui-components/layer/Layer'
import {usePortal} from '../../../../../ui-components/portal/usePortal'
import {CapabilityGate} from '../../../../components/CapabilityGate'
import {UserAvatar} from '../../../../components/userAvatar/UserAvatar'
import {type NavbarAction} from '../../../../config/studio/types'
import {type Tool} from '../../../../config/types'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {GlobalPerspectiveNav} from '../../../../perspective/navbar/GlobalPerspectiveNav'
import {useColorSchemeSetValue} from '../../../colorScheme'
import {useToolMenuComponent} from '../../../studio-components-hooks/useToolMenuComponent'
import {useWorkspace} from '../../../workspace'
import {useWorkspaces} from '../../../workspaces/useWorkspaces'
import {HomeButton} from '../home/HomeButton'
import {UserMenuAuthAction} from '../userMenu/UserMenuAuthAction'
import {WorkspaceMenuButton} from '../workspace/WorkspaceMenuButton'
import {AppearanceMenu} from './ApperanceMenu'
import {LocaleMenu} from './LocaleMenu'
import {ManageMenu} from './ManageMenu'
import {backdrop, innerCard, root} from './NavDrawer.css'

const ANIMATION_TRANSITION: Transition = {
  bounce: 0,
  damping: 20,
  mass: 0.5,
  stiffness: 200,
  type: 'spring',
}

const BACKDROP_VARIANTS: Variants = {
  open: {
    opacity: 1,
  },
  closed: {
    opacity: 0,
  },
}

const INNER_CARD_VARIANTS: Variants = {
  open: {
    x: '0%',
  },
  closed: {
    x: '-100%',
  },
}

// `Layer` sets its own `position` inline, so the drawer's has to be passed the same way.
const ROOT_STYLE: CSSProperties = {position: 'fixed'}

const InnerCardMotion = motion.create(Flex)

interface NavDrawerProps {
  __internal_actions?: NavbarAction[]
  activeToolName?: string
  isOpen: boolean
  onClose: () => void
  /** Renders the global perspective pickers, which the navbar leaves out on narrow screens. */
  showPerspectives?: boolean
  tools: Tool[]
}

export const NavDrawer = memo(function NavDrawer(props: NavDrawerProps) {
  const {
    __internal_actions: actions,
    activeToolName,
    isOpen,
    onClose,
    showPerspectives,
    tools,
  } = props

  const setScheme = useColorSchemeSetValue()
  const {currentUser} = useWorkspace()
  const workspaces = useWorkspaces()
  const ToolMenu = useToolMenuComponent()
  const portal = usePortal()

  const {t} = useTranslation()

  // Menus and dialogs opened from the drawer (the perspective pickers, the create release dialog)
  // render in the portal. Without this, tabbing inside such a dialog lets the lock pull focus
  // back into the drawer.
  const trapDrawerFocus: ReactFocusLockProps['whiteList'] = (interactionElement) =>
    !portal.element?.contains(interactionElement)

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape') {
        onClose()
      }
    },
    [onClose],
  )

  const handleActionClick = useCallback(
    (action: () => void) => {
      action?.()
      onClose()
    },
    [onClose],
  )

  const actionNodes = useMemo(() => {
    return actions
      ?.filter((v) => v.location === 'sidebar')
      ?.map((action) => {
        const {render: ActionComponent} = action

        if (ActionComponent) return <ActionComponent key={action.name} />

        return (
          <Button
            key={action.name}
            icon={action?.icon}
            justify="flex-start"
            mode="bleed"
            onClick={() => handleActionClick(action.onAction)}
            selected={action.selected}
            size="large"
            text={action.title}
            width="fill"
          />
        )
      })
  }, [actions, handleActionClick])

  return (
    <AnimatePresence>
      {isOpen && (
        <TrapFocus returnFocus whiteList={trapDrawerFocus}>
          <Layer className={root} onKeyDown={handleKeyDown} style={ROOT_STYLE}>
            <motion.div
              className={backdrop}
              animate="open"
              data-open={isOpen}
              exit="closed"
              initial="closed"
              onClick={onClose}
              transition={ANIMATION_TRANSITION}
              variants={BACKDROP_VARIANTS}
            />
            <InnerCardMotion
              animate="open"
              className={innerCard}
              data-open={isOpen}
              exit="closed"
              flexDirection="column"
              height="100%"
              initial="closed"
              shadow={1}
              tone="default"
              transition={ANIMATION_TRANSITION}
              variants={INNER_CARD_VARIANTS}
            >
              <Box borderBottom>
                <Flex gap={3} padding={3} flexDirection="column">
                  <Flex alignItems="center">
                    {/* Current user */}
                    <Flex flexBasis="0%" flexGrow={1} alignItems="center" paddingRight={2}>
                      <CapabilityGate capability="globalUserMenu">
                        <Flex flexBasis="0%" flexGrow={1} alignItems="center">
                          <UserAvatar size={1} user="me" />
                          <Box
                            flexBasis="0%"
                            flexGrow={1}
                            marginLeft={3}
                            title={currentUser?.name || currentUser?.email}
                          >
                            <Text size={1} truncate={1} weight="medium" as="div" trim={true}>
                              {currentUser?.name || currentUser?.email}
                            </Text>
                          </Box>
                        </Flex>
                      </CapabilityGate>
                    </Flex>

                    <Button
                      icon={CloseIcon}
                      mode="bleed"
                      onClick={onClose}
                      tooltipProps={{content: t('user-menu.close-menu')}}
                    />
                  </Flex>

                  {workspaces.length > 1 && (
                    <Flex flexBasis="0%" flexGrow={1} gap={1}>
                      <HomeButton />
                      <WorkspaceMenuButton />
                    </Flex>
                  )}
                </Flex>
              </Box>

              {showPerspectives && (
                <Box borderBottom flexShrink={0} padding={3}>
                  <Flex flexDirection="column" gap={2}>
                    <GlobalPerspectiveNav fullWidth />
                  </Flex>
                </Box>
              )}

              <Flex
                flexDirection="column"
                flexBasis="0%"
                flexGrow={1}
                justifyContent="space-between"
                overflow="auto"
              >
                {/* Tools */}
                <Box flexShrink={0} padding={2}>
                  {/* oxlint-disable-next-line react/static-components -- ToolMenu comes from useToolMenuComponent(), stable per workspace */}
                  <ToolMenu
                    activeToolName={activeToolName}
                    closeSidebar={onClose}
                    context="sidebar"
                    isSidebarOpen={isOpen}
                    tools={tools}
                  />
                </Box>

                <Flex flexDirection="column">
                  {actionNodes && (
                    <Box flexShrink={0} padding={2}>
                      <VStack gap={1}>{actionNodes}</VStack>
                    </Box>
                  )}

                  {setScheme && <AppearanceMenu setScheme={setScheme} />}
                  <LocaleMenu />
                  <CapabilityGate capability="globalUserMenu">
                    <ManageMenu />
                  </CapabilityGate>
                </Flex>
              </Flex>

              <CapabilityGate capability="globalUserMenu">
                <UserMenuAuthAction layout="drawer" />
              </CapabilityGate>
            </InnerCardMotion>
          </Layer>
        </TrapFocus>
      )}
    </AnimatePresence>
  )
})
