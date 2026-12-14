import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Caption} from '../../../../ui-components/__tests__/storyLayout'
import {Menu} from '../../../../ui-components/menu/Menu'
import {StudioCard} from '../../../astryx'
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
      <StudioCard padding={4} style={{maxWidth: 320}}>
        <VStack gap={2}>
          <Caption weight="medium">view content releases</Caption>
          <StudioCard padding={1} radius={2} shadow={2}>
            <Menu>
              <ViewContentReleasesMenuItem />
            </Menu>
          </StudioCard>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
