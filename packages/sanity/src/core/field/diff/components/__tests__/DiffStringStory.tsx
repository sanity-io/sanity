import {type StringSchemaType} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {type Annotation, type StringDiff} from '../../../types'
import {StringFieldDiff} from '../../../types/string/diff/StringFieldDiff'
import {DiffString} from '../DiffString'

const ANNOTATION: Annotation = {timestamp: '2024-01-01T00:00:00.000Z', author: 'grrm'}

const MIXED: StringDiff = {
  type: 'string',
  action: 'changed',
  isChanged: true,
  fromValue: 'Hello world',
  toValue: 'Hello there',
  annotation: ANNOTATION,
  segments: [
    {type: 'stringSegment', action: 'unchanged', text: 'Hello '},
    {type: 'stringSegment', action: 'removed', text: 'world', annotation: ANNOTATION},
    {type: 'stringSegment', action: 'added', text: 'there', annotation: ANNOTATION},
  ],
}

const WRAPPED: StringDiff = {
  type: 'string',
  action: 'changed',
  isChanged: true,
  fromValue: 'A short title',
  toValue:
    'A wrapped title that should break across lines because it is long enough to overflow the preview box padding.',
  annotation: ANNOTATION,
  segments: [
    {type: 'stringSegment', action: 'removed', text: 'A short title', annotation: ANNOTATION},
    {
      type: 'stringSegment',
      action: 'added',
      text: 'A wrapped title that should break across lines because it is long enough to overflow the preview box padding.',
      annotation: ANNOTATION,
    },
  ],
}

const STRING_SCHEMA = {name: 'title', jsonType: 'string'} as StringSchemaType

/**
 * Chromatic sentinel for review-changes string segments after the ui5 Text
 * and Panda CSS migration: unchanged / removed / added inline decorations
 * (DiffString) and the pre-wrap field wrapper (StringFieldDiff). Fixture
 * copy only; tooltips stay closed.
 */
export function DiffStringStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 420}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              mixed segments
            </Text>
            <DiffString diff={MIXED} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              field wrapper · wrap
            </Text>
            <StringFieldDiff diff={WRAPPED} schemaType={STRING_SCHEMA} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
