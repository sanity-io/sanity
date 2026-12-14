import {HStack} from '@astryxdesign/core/HStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useStateLink} from 'sanity/router'

import {StudioCard} from '../../../../astryx'
import {useActiveWorkspace} from '../../../activeWorkspaceMatcher/useActiveWorkspace'
import {WorkspacePreviewIcon} from '../workspace/WorkspacePreview'

const LOGO_MARK_SIZE = 25 // width and height, px

const styles = stylex.create({
  link: {
    borderRadius: primitives['--sanity-radius-2'],
    boxShadow: {
      'default': null,
      ':focus-visible': `0 0 0 1px var(--card-bg-color), 0 0 0 calc(1px + ${semantic['--sanity-focus-ring-width']}) ${semantic['--sanity-color-focus-ring']}`,
    },
    display: 'flex',
    outline: 'none',
    textDecoration: 'none',
  },
  logoMark: {
    height: `${LOGO_MARK_SIZE}px`,
    overflow: 'hidden',
    width: `${LOGO_MARK_SIZE}px`,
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
    <StudioCard as="a" href={rootHref} onClick={handleRootClick} xstyle={styles.link}>
      <HStack align="center">
        <StudioCard overflow="hidden" radius={2} xstyle={styles.logoMark}>
          <HStack align="center" height="100%" justify="center">
            <WorkspacePreviewIcon icon={activeWorkspace.icon} size="small" />
          </HStack>
        </StudioCard>
      </HStack>
    </StudioCard>
  )
}
