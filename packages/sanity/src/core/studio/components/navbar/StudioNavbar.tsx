import {MenuIcon} from '@sanity/icons/Menu'
import {
  BoundaryElementProvider,
  Card,
  Layer,
  LayerProvider,
  PortalProvider,
  useMediaIndex,
} from '@sanity/ui'
import {clsx} from 'clsx'
import {useCallback, use, useEffect, useMemo, useRef, useState} from 'react'
import {NavbarContext} from 'sanity/_singletons'
import {type RouterState, useRouterState} from 'sanity/router'
import {styled} from 'styled-components'
import {Grid, Flex, Box} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'
import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {CapabilityGate} from '../../../components/CapabilityGate'
import {type NavbarProps} from '../../../config/studio/types'
import {isDev} from '../../../environment'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {getDefaultVariant} from '../../../perspective/getDefaultVariant'
import {GlobalPerspectiveNav} from '../../../perspective/navbar/GlobalPerspectiveNav'
import {usePerspective} from '../../../perspective/usePerspective'
import {getReleaseTone} from '../../../releases/util/getReleaseTone'
import {StudioToursButton} from '../../../tours/components/StudioToursButton'
import {useToolMenuComponent} from '../../studio-components-hooks/useToolMenuComponent'
import {useWorkspace} from '../../workspace'
import {ConfigIssuesButton} from './configIssues/ConfigIssuesButton'
import {FreeTrial} from './free-trial/FreeTrial'
import {FreeTrialProvider} from './free-trial/FreeTrialProvider'
import {HomeButton} from './home/HomeButton'
import {NavDrawer} from './navDrawer/NavDrawer'
import {NewDocumentButton} from './new-document/NewDocumentButton'
import {useNewDocumentOptions} from './new-document/useNewDocumentOptions'
import {PresenceMenu} from './presence/PresenceMenu'
import {ResourcesButton} from './resources/ResourcesButton'
import {SearchPopover} from './search/components/SearchPopover'
import {SearchProvider} from './search/contexts/search/SearchProvider'
import {SearchButton} from './search/SearchButton'
import {SearchDialog} from './search/SearchDialog'
import {navbar, navGrid, navGridToolsStart, navTools} from './StudioNavbar.css'
import {UserMenu} from './userMenu/UserMenu'
import {WorkspaceMenuButton} from './workspace/WorkspaceMenuButton'

const EMPTY_ARRAY: [] = []

const RootLayer = styled(Layer)`
  min-height: auto;
  position: relative;

  &[data-search-open='true'] {
    top: 0;
    position: sticky;
  }
`

const RootCard = styled(Card)`
  line-height: 0;
`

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

  // With variants on, the navbar reads left to right as where you are and what you open
  // (workspace, tools), then what you do (search, new document, the perspective). The middle stays
  // clear, and the new document button sits apart from the document header's pickers.
  const toolsAtStart = variantsEnabled
  const newDocumentButton = (
    <NewDocumentButton
      {...newDocumentOptions}
      modal={shouldRender.newDocumentFullscreen ? 'dialog' : 'popover'}
    />
  )
  const desktopSearchButton = shouldRender.searchFullscreen ? null : (
    <SearchButton onClick={handleOpenSearch} ref={setSearchOpenButtonEl} />
  )

  return (
    <FreeTrialProvider>
      <RootLayer zOffset={100} data-search-open={searchFullscreenOpen}>
        <RootCard
          className={navbar}
          tone={variantsEnabled ? 'default' : getReleaseTone(selectedPerspective)}
          data-testid="studio-navbar"
          data-ui="Navbar"
          padding={3}
          shadow={1}
          sizing="border"
        >
          <Grid className={toolsAtStart ? clsx(navGrid, navGridToolsStart) : navGrid} gap={1}>
            {/** Left flex */}
            <TooltipDelayGroupProvider>
              <Flex alignItems="center" gap={2} justifyContent="flex-start">
                <Flex alignItems="center" gap={2}>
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
                  <Flex gap={1}>
                    <HomeButton />
                    <WorkspaceMenuButton />
                  </Flex>
                </Flex>
                {/* With variants on, new document and search sit on the right instead */}
                {!toolsAtStart && newDocumentButton}
                {!toolsAtStart && desktopSearchButton}
              </Flex>
            </TooltipDelayGroupProvider>

            {/** Center flex */}
            <Flex
              alignItems="center"
              className={navTools}
              justifyContent={toolsAtStart ? 'flex-start' : 'center'}
            >
              {shouldRender.tools && (
                // Sized to the tools, so a Studio tour can point at them and not the empty space
                // after them. It may shrink, so tools that do not fit still move into the overflow
                // menu.
                <Flex
                  alignItems="center"
                  data-tour-anchor={toolsAtStart ? 'navbar-tools' : undefined}
                  flexShrink={1}
                  style={{minWidth: 0, maxWidth: '100%'}}
                >
                  {/* oxlint-disable-next-line react/static-components -- this is intentional and how the middleware components has to work */}
                  <ToolMenu
                    activeToolName={activeToolName}
                    closeSidebar={handleCloseDrawer}
                    context="topbar"
                    isSidebarOpen={false}
                    tools={tools}
                  />
                </Flex>
              )}
            </Flex>

            {/** Right flex */}
            <TooltipDelayGroupProvider>
              <Flex alignItems="center" gap={1} justifyContent="flex-end">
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

                {toolsAtStart && (
                  <Flex alignItems="center" data-tour-anchor="navbar-actions" gap={1}>
                    {desktopSearchButton}
                    {newDocumentButton}
                  </Flex>
                )}
                {!shouldRender.perspectivesInDrawer && <GlobalPerspectiveNav />}
                {actionNodes}
                {shouldRender.tools && <FreeTrial type="topbar" />}
                {/* Tours of Studio changes, only with the variants beta for now */}
                {variantsEnabled && <StudioToursButton />}
                <PresenceMenu />
                {shouldRender.configIssues && <ConfigIssuesButton />}
                {shouldRender.resources && <ResourcesButton />}

                {/* Search button (mobile) */}
                {shouldRender.searchFullscreen && (
                  <SearchButton onClick={handleOpenSearchFullscreen} ref={setSearchOpenButtonEl} />
                )}

                {shouldRender.tools && (
                  <CapabilityGate capability="globalUserMenu">
                    <Box flexBasis="auto" flexGrow={0} flexShrink={0} marginLeft={1}>
                      <UserMenu />
                    </Box>
                  </CapabilityGate>
                )}
              </Flex>
            </TooltipDelayGroupProvider>
          </Grid>
        </RootCard>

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
      </RootLayer>
    </FreeTrialProvider>
  )
}
