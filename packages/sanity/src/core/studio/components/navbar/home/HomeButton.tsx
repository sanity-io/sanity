import {useStateLink} from 'sanity/router'

import {Card, Flex} from '../../../../../ui-kit'
import {useActiveWorkspace} from '../../../activeWorkspaceMatcher/useActiveWorkspace'
import {WorkspacePreviewIcon} from '../workspace/WorkspacePreview'
import {homeButton, logoMarkContainer} from './HomeButton.css'

const RADIUS = 2

/**
 * Home button in the main navbar.
 *
 * - Displays the workspace icon only.
 */
export function HomeButton() {
  const {activeWorkspace} = useActiveWorkspace()
  const {href: rootHref, onClick: handleRootClick} = useStateLink({state: {}})

  return (
    <Card as="a" className={homeButton} href={rootHref} onClick={handleRootClick}>
      <Flex alignItems="center">
        <Card className={logoMarkContainer} overflow="hidden" radius={RADIUS}>
          <Flex alignItems="center" height="100%" justifyContent="center">
            <WorkspacePreviewIcon icon={activeWorkspace.icon} size="small" />
          </Flex>
        </Card>
      </Flex>
    </Card>
  )
}
