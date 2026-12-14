import {Box, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Menu} from '../../../../ui-components/menu/Menu'
import {AgentBundleMenuItem} from '../releases/AgentBundleMenuItem'

const BUNDLE = {id: 'agent-story', applicationKey: 'story-app'}

/**
 * Chromatic sentinel for the agent-bundle perspective menu item: ui5 Box
 * padding around the sparkle icon (badge-suggest color). Unselected; the
 * menu stays open as a static list. Shared with Storybook via a thin CSF
 * wrapper.
 */
export function AgentBundleMenuItemStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box tone="default" padding={4} style={{maxWidth: 320}}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            unselected
          </Text>
          <Box tone="default" padding={1} radius={2} shadow={2}>
            <Menu>
              <AgentBundleMenuItem bundle={BUNDLE} />
            </Menu>
          </Box>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
