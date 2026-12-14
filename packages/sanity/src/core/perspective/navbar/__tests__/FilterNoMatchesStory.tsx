import {Box, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {FilterNoMatches} from '../FilterNoMatches'

/**
 * Chromatic sentinel for the perspective-menu empty-filter chrome: muted ui5
 * Text inside Box padding. Short and long queries pin wrapping of the
 * interpolated filter string. Copy is a locale fixture — no live search.
 */
export function FilterNoMatchesStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box tone="default" padding={4} style={{maxWidth: 320}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              short query
            </Text>
            <Box tone="default" radius={3} shadow={2}>
              <FilterNoMatches filter="zzzz" />
            </Box>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              long query
            </Text>
            <Box tone="default" radius={3} shadow={2}>
              <FilterNoMatches filter="Norwegian market with extra words" />
            </Box>
          </VStack>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
