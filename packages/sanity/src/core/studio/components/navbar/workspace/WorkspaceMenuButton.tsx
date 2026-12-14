import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
// oxlint-disable-next-line no-restricted-imports
import {Button as UIButton} from '@sanity/ui'
import {useCallback, useMemo, useState} from 'react'
import {useObservablePromise} from 'react-rx'
import {take} from 'rxjs/operators'
import {Text, Box, Flex, VStack} from 'ui5'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton, type MenuButtonProps} from '../../../../../ui-components/menuButton/MenuButton'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {MenuDivider} from '../../../../../ui-kit'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useProjectStore} from '../../../../store/datastores'
import {useActiveWorkspace} from '../../../activeWorkspaceMatcher/useActiveWorkspace'
import {useVisibleWorkspaces} from '../../../workspaces/useVisibleWorkspaces'
import {ManageMenu} from './ManageMenu'
import {WorkspaceMenuItem} from './WorkspaceMenuItem'

const POPOVER_PROPS: MenuButtonProps['popover'] = {
  constrainSize: true,
  fallbackPlacements: ['bottom-end', 'bottom'],
  placement: 'bottom-end',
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
          <Tooltip content={t('workspaces.select-workspace-tooltip')} portal>
            {/* Not a ui5 `Text` child: its trimmed size 1 label is 9.5px tall, which makes this
                button 25.5px and puts the navbar's bottom edge, and its shadow, on a half pixel. */}
            <UIButton
              gap={2}
              iconRight={ChevronDownIcon}
              mode="bleed"
              padding={2}
              text={activeWorkspace.title}
              width="fill"
            />
          </Tooltip>
        </Flex>
      }
      id="workspace-menu"
      menu={
        <Menu padding={0} style={{maxWidth: '350px', minWidth: '250px', overflowY: 'hidden'}}>
          <ManageMenu
            multipleWorkspaces={visibleWorkspaces.length > 1}
            projectNamePromise={projectNamePromise}
          />
          {visibleWorkspaces.length > 1 && (
            <>
              <MenuDivider style={{padding: 0}} />
              <Box paddingTop={2} paddingBottom={1}>
                <Box paddingRight={5} paddingLeft={4} paddingBottom={3}>
                  <Text size={0} weight="medium" as="div" trim={true}>
                    {t('workspaces.action.switch-workspace')}
                  </Text>
                </Box>

                <VStack ref={stackRef} gap={1} style={{overflowY: 'auto', maxHeight: '40vh'}}>
                  {visibleWorkspaces.map((workspace) => (
                    <WorkspaceMenuItem
                      key={workspace.name}
                      workspace={workspace}
                      isSelected={workspace.name === activeWorkspace.name}
                      scrollbarWidth={scrollbarWidth}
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
