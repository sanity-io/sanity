import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {SparkleIcon} from '@sanity/icons/Sparkle'
import * as stylex from '@stylexjs/stylex'
import {memo, useCallback} from 'react'

import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {MenuLeadingColumn} from '../../../../ui-components/menuLeadingColumn/MenuLeadingColumn'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type AgentBundle} from '../../../store/agent/createAgentBundlesStore'
import {usePerspective} from '../../usePerspective'
import {useSetPerspective} from '../../useSetPerspective'

const HIGHLIGHTED_ROW = ':is(:hover, :focus, [data-hovered], [data-selected], [data-pressed])'

const styles = stylex.create({
  // The sparkle keeps the suggestion accent while the row is idle. A highlighted row (hovered,
  // keyboard active or selected) swaps the row's colours, so the icon follows the row's text colour like
  // the release rows' icons do instead of staying accent-on-accent.
  icon: {
    color: {
      default: semantic['--sanity-color-badge-suggest-icon'],
      [stylex.when.ancestor(HIGHLIGHTED_ROW)]: 'inherit',
    },
    margin: '-0.375rem',
  },
  iconBox: {
    flex: 'none',
  },
  iconBoxVariants: {
    padding: '2px 2px 0',
  },
  iconBoxClassic: {
    paddingBlock: 8,
    paddingInline: 12,
  },
  texts: {
    flexBasis: '0%',
    flexGrow: 1,
    maxWidth: 200,
    paddingBlock: 8,
    paddingRight: 8,
  },
  label: {
    color: 'inherit',
    minWidth: 0,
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
    <MenuItem
      className={stylex.props(stylex.defaultMarker()).className}
      onClick={handleClick}
      padding={1}
      pressed={active}
      renderMenuItem={() => (
        <HStack align="start" gap={1}>
          {variantsEnabled ? (
            <div {...stylex.props(styles.iconBox, styles.iconBoxVariants)}>
              <MenuLeadingColumn>
                <Icon icon={SparkleIcon} size="md" xstyle={styles.icon} />
              </MenuLeadingColumn>
            </div>
          ) : (
            <div {...stylex.props(styles.iconBox, styles.iconBoxClassic)}>
              <Icon icon={SparkleIcon} size="md" xstyle={styles.icon} />
            </div>
          )}
          <VStack gap={2} xstyle={styles.texts}>
            <HStack align="center" gap={3}>
              <Text
                as="div"
                color="inherit"
                hasCapsize
                type="supporting"
                weight="medium"
                xstyle={styles.label}
              >
                {label}
              </Text>
            </HStack>
          </VStack>
        </HStack>
      )}
      selected={active}
    />
  )
})
