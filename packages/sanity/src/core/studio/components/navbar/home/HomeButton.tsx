import {Box, Flex} from '@sanity/ui'
import {useStateLink} from 'sanity/router'

import {SelectableCard} from '../../../../../ui-components/selectableCard/SelectableCard'
import {useActiveWorkspace} from '../../../activeWorkspaceMatcher/useActiveWorkspace'
import {WorkspacePreviewIcon} from '../workspace/WorkspacePreview'
import {link, logoMarkContainer} from './HomeButton.css'

/**
 * Home button in the main navbar.
 *
 * - Displays the workspace icon only.
 */
export function HomeButton() {
  const {activeWorkspace} = useActiveWorkspace()
  const {href: rootHref, onClick: handleRootClick} = useStateLink({state: {}})

  return (
    <SelectableCard
      __unstable_focusRing
      as="a"
      className={link}
      href={rootHref}
      onClick={handleRootClick}
      radius={2}
    >
      <Flex alignItems="center">
        <Box className={logoMarkContainer} overflow="hidden" radius={2} tone="default">
          <Flex alignItems="center" height="100%" justifyContent="center">
            <WorkspacePreviewIcon icon={activeWorkspace.icon} size="small" />
          </Flex>
        </Box>
      </Flex>
    </SelectableCard>
  )
}
