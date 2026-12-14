import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {AnimatePresence, motion, type Transition, type Variants} from 'motion/react'
import {type KeyboardEvent, memo, useCallback, useMemo} from 'react'
import TrapFocus, {type ReactFocusLockProps} from 'react-focus-lock'

import {Button} from '../../../../../ui-components/button/Button'
import {Layer, StudioCard, usePortal} from '../../../../astryx'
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
import {layoutStyles} from '../layoutStyles'
import {UserMenuAuthAction} from '../userMenu/UserMenuAuthAction'
import {WorkspaceMenuButton} from '../workspace/WorkspaceMenuButton'
import {AppearanceMenu} from './ApperanceMenu'
import {LocaleMenu} from './LocaleMenu'
import {ManageMenu} from './ManageMenu'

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

const BackdropMotion = motion.create(StudioCard)
const InnerCardMotion = motion.create(StudioCard)

const styles = stylex.create({
  root: {
    height: '100%',
    left: 0,
    position: 'fixed',
    top: 0,
    width: '100%',
  },
  backdrop: {
    backgroundColor: semantic['--sanity-color-surface-default-backdrop'],
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  innerCard: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    maxWidth: '280px',
    minWidth: '200px',
    overflow: 'auto',
    pointerEvents: 'all',
    position: 'relative',
  },
  fixedBand: {
    flex: 'none',
  },
  userRow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  userName: {
    flexBasis: '0%',
    flexGrow: 1,
    marginInlineStart: primitives['--sanity-space-3'],
    minWidth: 0,
  },
  scrollArea: {
    flexBasis: '0%',
    flexGrow: 1,
    overflow: 'auto',
  },
})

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
          <Layer onKeyDown={handleKeyDown} {...stylex.props(styles.root)}>
            <BackdropMotion
              animate="open"
              data-open={isOpen}
              exit="closed"
              initial="closed"
              onClick={onClose}
              transition={ANIMATION_TRANSITION}
              variants={BACKDROP_VARIANTS}
              xstyle={styles.backdrop}
            />
            <InnerCardMotion
              animate="open"
              data-open={isOpen}
              exit="closed"
              initial="closed"
              shadow={1}
              transition={ANIMATION_TRANSITION}
              variants={INNER_CARD_VARIANTS}
              xstyle={styles.innerCard}
            >
              <StudioCard borderBottom>
                <VStack gap={3} padding={3} xstyle={layoutStyles.shrinkable}>
                  <HStack align="center" xstyle={layoutStyles.shrinkable}>
                    {/* Current user */}
                    <HStack
                      align="center"
                      paddingInlineEnd={2}
                      xstyle={[layoutStyles.shrinkable, styles.userRow]}
                    >
                      <CapabilityGate capability="globalUserMenu">
                        <HStack
                          align="center"
                          xstyle={[layoutStyles.shrinkable, styles.userRow]}
                        >
                          <UserAvatar size={1} user="me" />
                          <div
                            title={currentUser?.name || currentUser?.email}
                            {...stylex.props(styles.userName)}
                          >
                            <Text
                              as="div"
                              hasCapsize
                              hasTruncateTooltip={false}
                              maxLines={1}
                              type="label"
                            >
                              {currentUser?.name || currentUser?.email}
                            </Text>
                          </div>
                        </HStack>
                      </CapabilityGate>
                    </HStack>

                    <Button
                      icon={CloseIcon}
                      mode="bleed"
                      onClick={onClose}
                      tooltipProps={{content: t('user-menu.close-menu')}}
                    />
                  </HStack>

                  {workspaces.length > 1 && (
                    <HStack gap={1} xstyle={[layoutStyles.shrinkable, styles.userRow]}>
                      <HomeButton />
                      <WorkspaceMenuButton />
                    </HStack>
                  )}
                </VStack>
              </StudioCard>

              {showPerspectives && (
                <StudioCard borderBottom padding={3} xstyle={styles.fixedBand}>
                  <VStack gap={2} xstyle={layoutStyles.shrinkable}>
                    <GlobalPerspectiveNav fullWidth />
                  </VStack>
                </StudioCard>
              )}

              <VStack justify="between" xstyle={[layoutStyles.shrinkable, styles.scrollArea]}>
                {/* Tools */}
                <StudioCard padding={2} xstyle={styles.fixedBand}>
                  {/* oxlint-disable-next-line react/static-components -- ToolMenu comes from useToolMenuComponent(), stable per workspace */}
                  <ToolMenu
                    activeToolName={activeToolName}
                    closeSidebar={onClose}
                    context="sidebar"
                    isSidebarOpen={isOpen}
                    tools={tools}
                  />
                </StudioCard>

                <VStack xstyle={layoutStyles.shrinkable}>
                  {actionNodes && (
                    <StudioCard padding={2} xstyle={styles.fixedBand}>
                      <VStack gap={1} xstyle={layoutStyles.shrinkable}>
                        {actionNodes}
                      </VStack>
                    </StudioCard>
                  )}

                  {setScheme && <AppearanceMenu setScheme={setScheme} />}
                  <LocaleMenu />
                  <CapabilityGate capability="globalUserMenu">
                    <ManageMenu />
                  </CapabilityGate>
                </VStack>
              </VStack>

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
