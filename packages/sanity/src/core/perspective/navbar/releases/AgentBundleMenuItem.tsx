import {SparkleIcon} from '@sanity/icons/Sparkle'
import {memo, useCallback} from 'react'
import {Text, Box, Flex, Icon} from 'ui5'

import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {MenuLeadingColumn} from '../../../../ui-components/menuLeadingColumn/MenuLeadingColumn'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type AgentBundle} from '../../../store/agent/createAgentBundlesStore'
import {usePerspective} from '../../usePerspective'
import {useSetPerspective} from '../../useSetPerspective'
import {agentBundleIcon} from './AgentBundleMenuItem.css'

/**
 * Renders a menu item for an active agent bundle in the global perspective
 * picker. Visually matches `ReleasesMenuItem` so it blends into the
 * existing release list.
 *
 * @internal
 */
export const AgentBundleMenuItem = memo(function AgentBundleMenuItem({
  bundle,
  variantsEnabled = false,
}: {
  bundle: AgentBundle
  /** The variants beta's leading icon column, shared with the other menu rows. */
  variantsEnabled?: boolean
}) {
  const {t} = useTranslation()
  const setPerspective = useSetPerspective()
  const {selectedPerspectiveName} = usePerspective()

  const active = selectedPerspectiveName === bundle.id
  const label = t('version.agent-bundle.proposed-changes')

  const handleClick = useCallback(() => setPerspective(bundle.id), [bundle.id, setPerspective])

  return (
    <MenuItem
      onClick={handleClick}
      padding={1}
      pressed={active}
      renderMenuItem={() => (
        <Flex alignItems="flex-start" gap={1}>
          {variantsEnabled ? (
            <Box flexBasis="auto" flexGrow={0} flexShrink={0} style={{padding: '2px 2px 0'}}>
              <MenuLeadingColumn>
                <Icon size={1} className={agentBundleIcon} icon={SparkleIcon} />
              </MenuLeadingColumn>
            </Box>
          ) : (
            <Box flexBasis="auto" flexGrow={0} flexShrink={0} paddingX={3} paddingY={2}>
              <Icon size={1} className={agentBundleIcon} icon={SparkleIcon} />
            </Box>
          )}
          <Flex
            flexBasis="0%"
            flexGrow={1}
            paddingY={2}
            paddingRight={2}
            gap={2}
            style={{maxWidth: '200px'}}
            flexDirection="column"
          >
            <Flex gap={3} alignItems="center">
              <Text
                size={1}
                weight="medium"
                style={{minWidth: 0, color: 'var(--card-fg-color)'}}
                as="div"
                trim={true}
              >
                {label}
              </Text>
            </Flex>
          </Flex>
        </Flex>
      )}
      selected={active}
    />
  )
})
