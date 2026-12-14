import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Caption} from '../../../../ui-components/__tests__/storyLayout'
import {Menu} from '../../../../ui-components/menu/Menu'
import {StudioCard} from '../../../astryx'
import {AgentBundleMenuItem} from '../releases/AgentBundleMenuItem'

const BUNDLE = {id: 'agent-story', applicationKey: 'story-app'}

/**
 * Chromatic sentinel for the agent-bundle perspective menu item: padded box
 * around the sparkle icon (badge-suggest color). Unselected; the
 * menu stays open as a static list. Shared with Storybook via a thin CSF
 * wrapper.
 */
export function AgentBundleMenuItemStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 320}}>
        <VStack gap={2}>
          <Caption weight="medium">unselected</Caption>
          <StudioCard padding={1} radius={2} shadow={2}>
            <Menu>
              <AgentBundleMenuItem bundle={BUNDLE} />
            </Menu>
          </StudioCard>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
