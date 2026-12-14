import {Box, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Menu} from '../../../../ui-components/menu/Menu'
import {ViewContentReleasesMenuItem} from '../releases/ViewContentReleasesMenuItem'

/**
 * Chromatic sentinel for the sticky bottom of the releases perspective menu:
 * the "View Content Releases" row. Rendered as a static Menu list so the
 * snapshot shows the Calendar icon and MenuItem chrome without opening a
 * popover. Shared with Storybook via a thin CSF wrapper.
 */
export function ReleasesMenuActionsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box tone="default" padding={4} style={{maxWidth: 320}}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            view content releases
          </Text>
          <Box tone="default" padding={1} radius={2} shadow={2}>
            <Menu>
              <ViewContentReleasesMenuItem />
            </Menu>
          </Box>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
