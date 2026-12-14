import * as stylex from '@stylexjs/stylex'
import {useStateLink} from 'sanity/router'

import {Card, Flex} from '../../../../../kit'
import {useActiveWorkspace} from '../../../activeWorkspaceMatcher/useActiveWorkspace'
import {WorkspacePreviewIcon} from '../workspace/WorkspacePreview'

const LOGO_MARK_SIZE = 25 // width and height, px
const RADIUS = 2

const styles = stylex.create({
  logoMark: {
    height: LOGO_MARK_SIZE,
    width: LOGO_MARK_SIZE,
  },
  link: {
    boxShadow: {
      'default': null,
      ':focus-visible': 'var(--card-focus-box-shadow)',
    },
    display: 'flex',
    outline: 'none',
    textDecoration: 'none',
  },
})

/**
 * Home button in the main navbar.
 *
 * - Displays the workspace icon only.
 */
export function HomeButton() {
  const {activeWorkspace} = useActiveWorkspace()
  const {href: rootHref, onClick: handleRootClick} = useStateLink({state: {}})

  return (
    <Card as="a" href={rootHref} onClick={handleRootClick} radius={RADIUS} xstyle={styles.link}>
      <Flex alignItems="center">
        <Card overflow="hidden" radius={RADIUS} xstyle={styles.logoMark}>
          <Flex alignItems="center" height="100%" justifyContent="center">
            <WorkspacePreviewIcon icon={activeWorkspace.icon} size="small" />
          </Flex>
        </Card>
      </Flex>
    </Card>
  )
}
