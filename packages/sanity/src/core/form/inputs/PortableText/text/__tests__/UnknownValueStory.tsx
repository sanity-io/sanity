import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {UnknownValue} from '../UnknownValue'

/**
 * Chromatic sentinel for the Portable Text unknown-value chrome after the
 * Panda CSS migration: the dotted muted border on inline vs block wrappers,
 * and the tooltip that lists the unknown mark names. Fixture labels only —
 * no editor, no live document.
 */
export function UnknownValueStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 480, minHeight: 200}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              inline
            </Text>
            <Text size={1} as="div" trim={true}>
              a paragraph with{' '}
              <UnknownValue labels={['unknown mark "em"']}>schema-less mark</UnknownValue> in it
            </Text>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              inline · several names
            </Text>
            <Text size={1} as="div" trim={true}>
              a paragraph with{' '}
              <UnknownValue labels={['unknown mark "em"', 'unknown annotation "link"']}>
                several unknown marks
              </UnknownValue>{' '}
              in it
            </Text>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              block
            </Text>
            <UnknownValue block labels={['unknown style "h4"']}>
              <Text size={1} as="div" trim={true}>
                schema-less heading
              </Text>
            </UnknownValue>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
