import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {Blockquote} from '../Blockquote'
import {Paragraph} from '../Paragraph'

/**
 * Chromatic sentinel for Portable Text review-changes paragraph and
 * blockquote wrappers after the Panda CSS migration. Heading styles live on
 * the sibling Portable Text Diff story. Fixture copy only.
 */
export function PortableTextDiffBlocksStory() {
  return (
    <Card padding={4} style={{maxWidth: 480}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            paragraph
          </Text>
          <Paragraph>
            A short review-changes paragraph that should wrap without extra margin.
          </Paragraph>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            paragraph · wrapped
          </Text>
          <Paragraph>
            A longer review-changes paragraph that is long enough to wrap across more than one line
            inside the padded card so overflow-wrap stays visible.
          </Paragraph>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            blockquote
          </Text>
          <Blockquote>
            Quoted portable-text that should keep the blockquote margin reset.
          </Blockquote>
        </VStack>
      </VStack>
    </Card>
  )
}
