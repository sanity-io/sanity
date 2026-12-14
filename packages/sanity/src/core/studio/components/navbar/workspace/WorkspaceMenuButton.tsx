import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {Text, Box, Flex, VStack} from '@sanity/ui'
import {type CSSProperties, useCallback, useMemo, useState} from 'react'
import {useObservablePromise} from 'react-rx'
import {take} from 'rxjs/operators'

import {Button} from '../../../../../ui-components/button/Button'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {MenuButton, type MenuButtonProps} from '../../../../../ui-components/menuButton/MenuButton'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useProjectStore} from '../../../../store/datastores'
import {useActiveWorkspace} from '../../../activeWorkspaceMatcher/useActiveWorkspace'
import {useVisibleWorkspaces} from '../../../workspaces/useVisibleWorkspaces'
import {ManageMenu} from './ManageMenu'
import {menu, workspaceList} from './WorkspaceMenuButton.css'
import {WorkspaceMenuItem} from './WorkspaceMenuItem'

const POPOVER_PROPS: MenuButtonProps['popover'] = {
  constrainSize: true,
  placement: 'bottom-start',
  tone: 'default',
}

export function WorkspaceMenuButton() {
  const {visibleWorkspaces} = useVisibleWorkspaces()
  const {activeWorkspace} = useActiveWorkspace()
  const {t} = useTranslation()
  const [scrollbarWidth, setScrollbarWidth] = useState(0)

  const projectStore = useProjectStore()
  const projectNamePromise = useObservablePromise(
    useMemo(() => projectStore.getProjectName(), [projectStore]),
  )

  const stackRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      const hasScroll = node.scrollHeight > node.clientHeight
      setScrollbarWidth(hasScroll ? node.offsetWidth - node.clientWidth : 0)
    }
  }, [])

  // Preload probes on hover/focus so the result is already buffered by the
  // time the user clicks. The probe's grace window keeps the cached value
  // alive across the transient subscribe/unsubscribe cycle from `take(1)`.
  const handlePreload = useCallback(() => {
    visibleWorkspaces.forEach((workspace) => {
      workspace.auth.currentUserId?.pipe(take(1)).subscribe()
    })
  }, [visibleWorkspaces])

  return (
    <MenuButton
      button={
        <Flex onPointerEnter={handlePreload} onFocus={handlePreload}>
          <Tooltip content={t('workspaces.select-workspace-tooltip')}>
            <Button
              iconRight={ChevronDownIcon}
              mode="bleed"
              text={activeWorkspace.title}
              tooltipProps={null}
              width="fill"
            />
          </Tooltip>
        </Flex>
      }
      id="workspace-menu"
      menu={
        <Menu className={menu} padding={0}>
          <ManageMenu
            multipleWorkspaces={visibleWorkspaces.length > 1}
            projectNamePromise={projectNamePromise}
          />
          {visibleWorkspaces.length > 1 && (
            <>
              <MenuDivider />
              <Box paddingTop={2} paddingBottom={1}>
                <Box paddingRight={5} paddingLeft={4} paddingBottom={3}>
                  <Text size={0} weight="medium" as="div" trim={true}>
                    {t('workspaces.action.switch-workspace')}
                  </Text>
                </Box>

                <VStack
                  className={workspaceList}
                  ref={stackRef}
                  gap={1}
                  style={
                    {'--workspace-list-scrollbar-width': `${scrollbarWidth}px`} as CSSProperties
                  }
                >
                  {visibleWorkspaces.map((workspace) => (
                    <WorkspaceMenuItem
                      key={workspace.name}
                      workspace={workspace}
                      isSelected={workspace.name === activeWorkspace.name}
                    />
                  ))}
                </VStack>
              </Box>
            </>
          )}
        </Menu>
      }
      popover={POPOVER_PROPS}
    />
  )
}
