import {Grid} from '@astryxdesign/core/Grid'
import {HStack} from '@astryxdesign/core/HStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {MenuIcon} from '@sanity/icons/Menu'
import * as stylex from '@stylexjs/stylex'
import {useCallback, use, useEffect, useMemo, useRef, useState} from 'react'
import {NavbarContext} from 'sanity/_singletons'
import {type RouterState, useRouterState} from 'sanity/router'

import {Button} from '../../../../ui-components/button/Button'
import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {
  BoundaryElementProvider,
  Layer,
  LayerProvider,
  PortalProvider,
  StudioCard,
  useMediaIndex,
} from '../../../astryx'
import {CapabilityGate} from '../../../components/CapabilityGate'
import {type NavbarProps} from '../../../config/studio/types'
import {isDev} from '../../../environment'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {getDefaultVariant} from '../../../perspective/getDefaultVariant'
import {GlobalPerspectiveNav} from '../../../perspective/navbar/GlobalPerspectiveNav'
import {usePerspective} from '../../../perspective/usePerspective'
import {getReleaseTone} from '../../../releases/util/getReleaseTone'
import {useToolMenuComponent} from '../../studio-components-hooks/useToolMenuComponent'
import {useWorkspace} from '../../workspace'
import {ConfigIssuesButton} from './configIssues/ConfigIssuesButton'
import {FreeTrial} from './free-trial/FreeTrial'
import {FreeTrialProvider} from './free-trial/FreeTrialProvider'
import {HomeButton} from './home/HomeButton'
import {compactControlsStyle, layoutStyles} from './layoutStyles'
import {navbarStyles} from './navbarStyles'
import {NavDrawer} from './navDrawer/NavDrawer'
import {NewDocumentButton} from './new-document/NewDocumentButton'
import {useNewDocumentOptions} from './new-document/useNewDocumentOptions'
import {PresenceMenu} from './presence/PresenceMenu'
import {ResourcesButton} from './resources/ResourcesButton'
import {SearchPopover} from './search/components/SearchPopover'
import {SearchProvider} from './search/contexts/search/SearchProvider'
import {SearchButton} from './search/SearchButton'
import {SearchDialog} from './search/SearchDialog'
import {UserMenu} from './userMenu/UserMenu'
import {WorkspaceMenuButton} from './workspace/WorkspaceMenuButton'

const EMPTY_ARRAY: [] = []

const styles = stylex.create({
  rootLayer: {
    minHeight: 'auto',
    position: 'relative',
  },
  rootLayerSearchOpen: {
    position: 'sticky',
    top: 0,
  },
  userMenu: {
    display: 'flex',
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
    marginInlineStart: primitives['--sanity-space-1'],
  },
})

/**
 * @hidden
 * @beta */
export function StudioNavbar(props: Omit<NavbarProps, 'renderDefault'>) {
  const {__internal_actions: actions = EMPTY_ARRAY} = props

  const {beta, name, tools} = useWorkspace()
  const routerState = useRouterState()
  const mediaIndex = useMediaIndex()
  const activeToolName = typeof routerState.tool === 'string' ? routerState.tool : undefined

  const newDocumentOptions = useNewDocumentOptions()
  const {t} = useTranslation()

  const {
    onSearchFullscreenOpenChange,
    onSearchOpenChange,
    searchFullscreenOpen,
    searchFullscreenPortalEl,
    searchOpen,
  } = use(NavbarContext)

  const {perspectiveStack, selectedPerspective, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  // Variants beta keeps one navbar color. Otherwise the bar follows the release tone.
  const variantsEnabled = Boolean(beta?.variants?.enabled)

  const ToolMenu = useToolMenuComponent()

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false)

  const routerStateRef = useRef<RouterState>(routerState)
  const workspaceNameRef = useRef<string>(name)

  // Close the NavDrawer when changing tool or workspace
  useEffect(() => {
    if (routerStateRef.current.tool !== routerState.tool || name !== workspaceNameRef.current) {
      setDrawerOpen(false)
    }

    routerStateRef.current = routerState
    workspaceNameRef.current = name
  }, [name, routerState])

  const [drawerButtonEl, setDrawerButtonEl] = useState<HTMLButtonElement | null>(null)
  const [searchOpenButtonEl, setSearchOpenButtonEl] = useState<HTMLButtonElement | null>(null)

  const shouldRender = useMemo(
    () => ({
      resources: mediaIndex > 1,
      collapsedPresenceMenu: mediaIndex <= 1,
      loginStatus: mediaIndex > 1,
      searchFullscreen: mediaIndex <= 1,
      configIssues: mediaIndex > 1 && isDev,
      newDocumentFullscreen: mediaIndex <= 1,
      tools: mediaIndex >= 3,
      perspectivesInDrawer: mediaIndex <= 1,
    }),
    [mediaIndex],
  )

  useEffect(() => {
    onSearchFullscreenOpenChange(searchFullscreenOpen)
  }, [searchFullscreenOpen, onSearchFullscreenOpenChange])

  // On desktop: force search dialog to be hidden
  // On mobile: force search popover to be hidden
  // This is a bit of a micro optimisation to prevent search surfaces from remaining open
  // when jumping between both mobile / desktop breakpoints.
  useEffect(() => {
    if (shouldRender.searchFullscreen) {
      onSearchOpenChange(false)
    } else {
      onSearchFullscreenOpenChange(false)
    }
  }, [onSearchFullscreenOpenChange, onSearchOpenChange, shouldRender.searchFullscreen])

  const handleOpenSearch = useCallback(() => {
    onSearchOpenChange(true)
  }, [onSearchOpenChange])

  const handleOpenSearchFullscreen = useCallback(() => {
    onSearchFullscreenOpenChange(true)
  }, [onSearchFullscreenOpenChange])

  const handleCloseSearch = useCallback(() => {
    onSearchOpenChange(false)
  }, [onSearchOpenChange])

  const handleCloseSearchFullscreen = useCallback(() => {
    onSearchFullscreenOpenChange(false)
    searchOpenButtonEl?.focus()
  }, [onSearchFullscreenOpenChange, searchOpenButtonEl])

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false)
    drawerButtonEl?.focus()
  }, [drawerButtonEl])

  const handleOpenDrawer = useCallback(() => {
    setDrawerOpen(true)
  }, [])

  const actionNodes = useMemo(() => {
    if (!shouldRender.tools) return null

    return actions
      ?.filter((v) => v.location === 'topbar')
      ?.map((action) => {
        const {render: ActionComponent} = action

        if (ActionComponent) return <ActionComponent key={action.name} />

        return (
          <Button
            key={action.name}
            iconRight={action?.icon}
            mode="bleed"
            onClick={action?.onAction}
            selected={action.selected}
            text={action.title}
          />
        )
      })
  }, [actions, shouldRender.tools])

  return (
    <FreeTrialProvider>
      <Layer
        zOffset={100}
        data-search-open={searchFullscreenOpen}
        {...stylex.props(styles.rootLayer, searchFullscreenOpen && styles.rootLayerSearchOpen)}
      >
        <StudioCard
          tone={variantsEnabled ? 'default' : getReleaseTone(selectedPerspective)}
          data-testid="studio-navbar"
          data-ui="Navbar"
          padding={3}
          shadow={1}
          style={compactControlsStyle}
          xstyle={navbarStyles.container}
        >
          <Grid gap={1} xstyle={[layoutStyles.shrinkable, navbarStyles.grid]}>
            {/** Left flex */}
            <TooltipDelayGroupProvider>
              <HStack align="center" gap={2} justify="start" xstyle={layoutStyles.shrinkable}>
                <HStack align="center" gap={2} xstyle={layoutStyles.shrinkable}>
                  {/* Menu button */}
                  {!shouldRender.tools && (
                    <Button
                      mode="bleed"
                      icon={MenuIcon}
                      onClick={handleOpenDrawer}
                      ref={setDrawerButtonEl}
                      tooltipProps={{content: t('user-menu.open-menu'), placement: 'bottom'}}
                    />
                  )}

                  {/* Home + workspace menu buttons */}
                  <HStack gap={1} xstyle={layoutStyles.shrinkable}>
                    <HomeButton />
                    <WorkspaceMenuButton />
                  </HStack>
                </HStack>
                {/* New document button */}
                <NewDocumentButton
                  {...newDocumentOptions}
                  modal={shouldRender.newDocumentFullscreen ? 'dialog' : 'popover'}
                />
                {/* Search button (desktop) */}
                {!shouldRender.searchFullscreen && (
                  <SearchButton onClick={handleOpenSearch} ref={setSearchOpenButtonEl} />
                )}
              </HStack>
            </TooltipDelayGroupProvider>

            {/** Center flex */}
            <HStack align="center" justify="center" xstyle={navbarStyles.tools}>
              {shouldRender.tools && (
                // oxlint-disable-next-line react/static-components -- this is intentional and how the middleware components has to work
                <ToolMenu
                  activeToolName={activeToolName}
                  closeSidebar={handleCloseDrawer}
                  context="topbar"
                  isSidebarOpen={false}
                  tools={tools}
                />
              )}
            </HStack>

            {/** Right flex */}
            <TooltipDelayGroupProvider>
              <HStack align="center" gap={1} justify="end" xstyle={layoutStyles.shrinkable}>
                {/* Search */}
                <LayerProvider>
                  <SearchProvider fullscreen={shouldRender.searchFullscreen}>
                    <BoundaryElementProvider element={document.body}>
                      {shouldRender.searchFullscreen ? (
                        <PortalProvider element={searchFullscreenPortalEl}>
                          <SearchDialog
                            onClose={handleCloseSearchFullscreen}
                            onOpen={handleOpenSearchFullscreen}
                            open={searchFullscreenOpen}
                            previewPerspective={perspectiveStack}
                            previewVariant={selectedVariantName}
                          />
                        </PortalProvider>
                      ) : (
                        <SearchPopover
                          onClose={handleCloseSearch}
                          onOpen={handleOpenSearch}
                          open={searchOpen}
                          previewPerspective={perspectiveStack}
                          previewVariant={selectedVariantName}
                        />
                      )}
                    </BoundaryElementProvider>
                  </SearchProvider>
                </LayerProvider>

                {!shouldRender.perspectivesInDrawer && <GlobalPerspectiveNav />}
                {actionNodes}
                {shouldRender.tools && <FreeTrial type="topbar" />}
                <PresenceMenu />
                {shouldRender.configIssues && <ConfigIssuesButton />}
                {shouldRender.resources && <ResourcesButton />}

                {/* Search button (mobile) */}
                {shouldRender.searchFullscreen && (
                  <SearchButton onClick={handleOpenSearchFullscreen} ref={setSearchOpenButtonEl} />
                )}

                {shouldRender.tools && (
                  <CapabilityGate capability="globalUserMenu">
                    <div {...stylex.props(styles.userMenu)}>
                      <UserMenu />
                    </div>
                  </CapabilityGate>
                )}
              </HStack>
            </TooltipDelayGroupProvider>
          </Grid>
        </StudioCard>

        {!shouldRender.tools && (
          <NavDrawer
            __internal_actions={actions}
            activeToolName={activeToolName}
            isOpen={drawerOpen}
            onClose={handleCloseDrawer}
            showPerspectives={shouldRender.perspectivesInDrawer}
            tools={tools}
          />
        )}
      </Layer>
    </FreeTrialProvider>
  )
}
