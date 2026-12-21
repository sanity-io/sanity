import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {ReviewChangesHighlightBlock} from '../ReviewChangesHighlightBlock'

function HighlightedBlock({fullScreen}: {fullScreen: boolean}) {
  return (
    <div style={{minHeight: 72, padding: 16, position: 'relative'}}>
      <Text size={1} as="div" trim={true}>
        Changed paragraph
      </Text>
      <ReviewChangesHighlightBlock $fullScreen={fullScreen} />
    </div>
  )
}

/**
 * Chromatic sentinel for the Portable Text review-changes highlight overlay
 * after the Panda CSS migration. Pins the yellow avatar-token wash, radius,
 * and the extra left inset in fullscreen. Fixture copy; no relative time.
 */
export function ReviewChangesHighlightBlockStory() {
  return (
    <Card padding={4} style={{maxWidth: 480}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            default
          </Text>
          <HighlightedBlock fullScreen={false} />
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            fullscreen
          </Text>
          <HighlightedBlock fullScreen />
        </VStack>
      </VStack>
    </Card>
  )
}
