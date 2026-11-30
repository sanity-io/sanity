import {type ArraySchemaType} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {
  type DuplicateKeysError,
  type MissingKeysError,
  type MixedArrayError,
} from '../../../../store/types/memberErrors'
import {DuplicateKeysAlert} from '../DuplicateKeysAlert'
import {MissingKeysAlert} from '../MissingKeysAlert'
import {MixedArrayAlert} from '../MixedArrayAlert'

const NOOP = () => undefined

const TAGS_TYPE = {
  name: 'tags',
  title: 'Tags',
  jsonType: 'array',
  of: [{name: 'tag', jsonType: 'object', fields: []}],
} as ArraySchemaType

const DUPLICATE_KEYS: DuplicateKeysError = {
  type: 'DUPLICATE_KEYS',
  schemaType: TAGS_TYPE,
  duplicates: [
    [0, 'shared'],
    [1, 'shared'],
  ],
}

const MISSING_KEYS: MissingKeysError = {
  type: 'MISSING_KEYS',
  schemaType: TAGS_TYPE,
  value: [{_key: 'kept'}, {}],
}

const MIXED_ARRAY: MixedArrayError = {
  type: 'MIXED_ARRAY',
  schemaType: TAGS_TYPE,
  value: [{_key: 'kept'}, 'legacy-string'],
}

/**
 * Chromatic sentinel for array-member error cards after the ui5 Text/Flex
 * migration. Duplicate keys and missing keys stay caution; mixed array is
 * critical. Details open in development. Fixture schema only; no patches.
 */
export function ArrayMemberErrorAlertsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 480}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              duplicate keys
            </Text>
            <DuplicateKeysAlert error={DUPLICATE_KEYS} onChange={NOOP} path={['tags']} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              missing keys
            </Text>
            <MissingKeysAlert error={MISSING_KEYS} onChange={NOOP} path={['tags']} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              mixed array
            </Text>
            <MixedArrayAlert error={MIXED_ARRAY} onChange={NOOP} path={['tags']} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
