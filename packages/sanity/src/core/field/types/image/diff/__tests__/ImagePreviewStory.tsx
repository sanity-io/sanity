import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {NoImagePreview} from '../ImagePreview'

/**
 * Chromatic sentinel for the review-changes image placeholder after the ui5
 * Flex migration: muted centered copy on a transparent Card, the state
 * ImageFieldDiff renders when a side has no asset. Locale copy only — no
 * image URL, no hotspot overlay.
 */
export function ImagePreviewStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 360, minHeight: 160}}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            no image
          </Text>
          <NoImagePreview />
        </VStack>
      </Card>
    </TestWrapper>
  )
}
