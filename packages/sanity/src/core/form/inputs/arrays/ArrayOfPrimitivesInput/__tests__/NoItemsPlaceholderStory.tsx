import {type ArraySchemaType, type FormNodeValidation} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {NoItemsPlaceholder} from '../NoItemsPlaceholder'

const ARRAY_SCHEMA = {
  name: 'tags',
  jsonType: 'array',
  of: [],
} as ArraySchemaType

const ERROR_VALIDATION: FormNodeValidation[] = [
  {level: 'error', message: 'At least one tag is required', path: ['tags']},
]

/**
 * Chromatic sentinel for the empty primitive-array placeholder after the
 * ui5 Text migration: default locale copy, and the critical Card tone when
 * the field has an error. No array members, no relative time.
 */
export function NoItemsPlaceholderStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 420}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              default
            </Text>
            <NoItemsPlaceholder schemaType={ARRAY_SCHEMA} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              with error
            </Text>
            <NoItemsPlaceholder schemaType={ARRAY_SCHEMA} validation={ERROR_VALIDATION} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
