import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {NoChanges} from '../NoChanges'

/**
 * Chromatic sentinel for the review-changes empty state after the ui5 Flex
 * migration: title + muted description spacing. Locale copy only — no
 * timeline or relative time.
 */
export function NoChangesStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 360}}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            empty review pane
          </Text>
          <NoChanges />
        </VStack>
      </Card>
    </TestWrapper>
  )
}
