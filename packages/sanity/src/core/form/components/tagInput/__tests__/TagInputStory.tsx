import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {TagInput} from '../tagInput'

const TAGS = [{value: 'Draft'}, {value: 'Review'}]

/**
 * Chromatic sentinel for the tags input after the Panda CSS migration: empty
 * placeholder, enabled pills with remove buttons, read-only (symmetric
 * padding when the remove button is omitted), and disabled muted pills.
 * Placeholder is a fixture so Chromatic does not depend on ontouchstart.
 */
export function TagInputStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 480}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              empty
            </Text>
            <TagInput placeholder="Add a tag" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              filled
            </Text>
            <TagInput placeholder="Add a tag" value={TAGS} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              read only
            </Text>
            <TagInput placeholder="Add a tag" readOnly value={[{value: 'Draft'}]} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              disabled
            </Text>
            <TagInput disabled placeholder="Add a tag" value={[{value: 'Draft'}]} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
