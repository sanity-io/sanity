import {SparkleIcon} from '@sanity/icons/Sparkle'
// oxlint-disable-next-line no-restricted-imports -- MenuItem with custom children not supported by ui-components
import {MenuItem} from '@sanity/ui/menu'
import * as stylex from '@stylexjs/stylex'
import {memo, useCallback} from 'react'
import {Text, Box, Flex, Icon} from 'ui5'

import {specificity} from '../../../../kit/specificity.stylex'
import {MenuLeadingColumn} from '../../../../ui-components/menuLeadingColumn/MenuLeadingColumn'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type AgentBundle} from '../../../store/agent/createAgentBundlesStore'
import {usePerspective} from '../../usePerspective'
import {useSetPerspective} from '../../useSetPerspective'

const styles = stylex.create({
  /**
   * The sparkle keeps the suggestion accent while the row is idle. A highlighted row (hovered,
   * keyboard active or selected) swaps the card tone, so the icon follows `--card-icon-color`
   * like the release rows' icons do instead of staying accent-on-accent.
   */
  agentBundleIcon: {
    '--sui-icon-color': {
      default: null,
      [specificity.outrank]: {
        'default': 'var(--card-badge-suggest-icon-color)',
        ':is([data-ui="MenuItem"]:hover *, [data-ui="MenuItem"][data-hovered] *, [data-ui="MenuItem"][data-selected] *, [data-ui="MenuItem"][data-pressed] *)':
          'var(--card-icon-color)',
      },
    },
    'margin': {default: null, [specificity.outrank]: -6},
  },
})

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
    <MenuItem onClick={handleClick} padding={1} pressed={active} selected={active}>
      <Flex alignItems="flex-start" gap={1}>
        {variantsEnabled ? (
          <Box flexBasis="auto" flexGrow={0} flexShrink={0} style={{padding: '2px 2px 0'}}>
            <MenuLeadingColumn>
              <Icon
                size={1}
                className={stylex.props(styles.agentBundleIcon).className}
                icon={SparkleIcon}
              />
            </MenuLeadingColumn>
          </Box>
        ) : (
          <Box flexBasis="auto" flexGrow={0} flexShrink={0} paddingX={3} paddingY={2}>
            <Icon
              size={1}
              className={stylex.props(styles.agentBundleIcon).className}
              icon={SparkleIcon}
            />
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
    </MenuItem>
  )
})
