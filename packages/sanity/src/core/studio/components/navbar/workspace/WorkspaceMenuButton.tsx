import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useState} from 'react'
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
import {compactControlsStyle, layoutStyles} from '../layoutStyles'
import {ManageMenu} from './ManageMenu'
import {WorkspaceMenuItem} from './WorkspaceMenuItem'

const styles = stylex.create({
  menu: {
    maxWidth: '350px',
    minWidth: '250px',
    overflowY: 'hidden',
  },
  divider: {
    padding: 0,
  },
  switcher: {
    paddingBlockEnd: primitives['--sanity-space-1'],
    paddingBlockStart: primitives['--sanity-space-2'],
  },
  switcherTitle: {
    paddingBlockEnd: primitives['--sanity-space-3'],
    paddingInlineEnd: primitives['--sanity-space-5'],
    paddingInlineStart: primitives['--sanity-space-4'],
  },
  list: {
    maxHeight: '40vh',
    overflowY: 'auto',
  },
})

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

  const stackRef = useCallback((node: HTMLElement | null) => {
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
        <HStack
          onFocus={handlePreload}
          onPointerEnter={handlePreload}
          style={compactControlsStyle}
          xstyle={layoutStyles.shrinkable}
        >
          <Tooltip content={t('workspaces.select-workspace-tooltip')} portal>
            <Button
              iconRight={ChevronDownIcon}
              mode="bleed"
              text={activeWorkspace.title}
              width="fill"
            />
          </Tooltip>
        </HStack>
      }
      id="workspace-menu"
      menu={
        <Menu padding={0} {...stylex.props(styles.menu)}>
          <ManageMenu
            multipleWorkspaces={visibleWorkspaces.length > 1}
            projectNamePromise={projectNamePromise}
          />
          {visibleWorkspaces.length > 1 && (
            <>
              <MenuDivider {...stylex.props(styles.divider)} />
              <div {...stylex.props(layoutStyles.shrinkable, styles.switcher)}>
                <div {...stylex.props(layoutStyles.shrinkable, styles.switcherTitle)}>
                  <Text as="div" hasCapsize size="xsm" weight="medium">
                    {t('workspaces.action.switch-workspace')}
                  </Text>
                </div>

                <VStack ref={stackRef} gap={1} xstyle={[layoutStyles.shrinkable, styles.list]}>
                  {visibleWorkspaces.map((workspace) => (
                    <WorkspaceMenuItem
                      key={workspace.name}
                      workspace={workspace}
                      isSelected={workspace.name === activeWorkspace.name}
                      scrollbarWidth={scrollbarWidth}
                    />
                  ))}
                </VStack>
              </div>
            </>
          )}
        </Menu>
      }
      popover={POPOVER_PROPS}
    />
  )
}
