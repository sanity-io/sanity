import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {Caption} from '../../../../ui-components/__tests__/storyLayout'
import {StudioCard} from '../../../astryx'
import {FilterNoMatches} from '../FilterNoMatches'

/**
 * Chromatic sentinel for the perspective-menu empty-filter chrome: muted
 * text inside padding. Short and long queries pin wrapping of the
 * interpolated filter string. Copy is a locale fixture — no live search.
 */
export function FilterNoMatchesStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 320}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Caption weight="medium">short query</Caption>
            <StudioCard radius={3} shadow={2}>
              <FilterNoMatches filter="zzzz" />
            </StudioCard>
          </VStack>
          <VStack gap={2}>
            <Caption weight="medium">long query</Caption>
            <StudioCard radius={3} shadow={2}>
              <FilterNoMatches filter="Norwegian market with extra words" />
            </StudioCard>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
