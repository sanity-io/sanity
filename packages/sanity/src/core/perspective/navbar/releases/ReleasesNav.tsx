import * as stylex from '@stylexjs/stylex'
import {type ComponentType} from 'react'

import {Card} from '../../../../kit'
import {useReleasesToolAvailable} from '../../../schedules/hooks/useReleasesToolAvailable'
import {useWorkspace} from '../../../studio/workspace'
import {ReleasesToolLink} from '../../ReleasesToolLink'
import {type ReleasesNavMenuItemPropsGetter} from '../../types'
import {usePerspective} from '../../usePerspective'
import {CurrentGlobalPerspectiveLabel} from '../currentGlobalPerspectiveLabel'
import {ReleasesMenu} from './ReleasesMenu'

const styles = stylex.create({
  container: {
    position: {
      'default': 'relative',
      ':is(*) a:hover': 'relative',
      ':is(*) button:hover': 'relative',
    },
    zIndex: {
      'default': null,
      ':is(*) a:hover': 2,
      ':is(*) button:hover': 2,
    },
    alignItems: 'center',
    gap: 2,
    padding: 2,
    marginTop: -4,
    marginBottom: -4,
  },
})

interface Props {
  /** Stretches the variants chip to its parent's width. The classic pill keeps its own width. */
  fullWidth?: boolean
  /** Includes the releases-tool control. The navbar passes this; other callers leave it off. */
  withReleasesToolButton?: boolean
  menuItemProps?: ReleasesNavMenuItemPropsGetter
  /**
   * Shows a link to each release's page next to it. Only the navbar's global perspective picker
   * does: a picker that chooses a perspective for something else must not navigate away.
   */
  showDetailLinks?: boolean
}

/**
 * Releases perspective picker.
 *
 * Without variants this is the classic pill: the releases tool, the current
 * perspective label, and a chevron menu. With variants it is the single chip.
 *
 * @internal
 */
export const ReleasesNav: ComponentType<Props> = ({
  fullWidth,
  menuItemProps,
  showDetailLinks,
  withReleasesToolButton,
}) => {
  const releasesToolAvailable = useReleasesToolAvailable()
  const {beta, releases} = useWorkspace()
  const variantsEnabled = Boolean(beta?.variants?.enabled)
  const isReleasesEnabled = !!releases?.enabled
  const {selectedPerspective, selectedPerspectiveName} = usePerspective()

  const menu = (
    <ReleasesMenu
      areReleasesEnabled={releasesToolAvailable && isReleasesEnabled}
      fullWidth={variantsEnabled ? fullWidth : undefined}
      menuItemProps={menuItemProps}
      selectedPerspectiveName={selectedPerspectiveName}
      showDetailLinks={variantsEnabled && showDetailLinks}
      variantsEnabled={variantsEnabled}
    />
  )

  if (variantsEnabled) return menu

  return (
    <Card
      border
      data-ui="ReleasesNav"
      display="flex"
      flex="none"
      radius="full"
      tone="inherit"
      xstyle={styles.container}
    >
      {withReleasesToolButton && releasesToolAvailable && <ReleasesToolLink />}
      <CurrentGlobalPerspectiveLabel selectedPerspective={selectedPerspective} />
      {menu}
    </Card>
  )
}
