import {type ArraySchemaType, type FormNodeValidation} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {NoItemsPlaceholder} from '../NoItemsPlaceholder'

const REQUIRED_ERROR: FormNodeValidation[] = [{level: 'error', message: 'Required', path: []}]

const PRIMITIVE_ARRAY_TYPE = {
  name: 'tags',
  jsonType: 'array',
  of: [{name: 'string', jsonType: 'string'}],
} as ArraySchemaType

/**
 * Chromatic sentinel for the empty primitive-array card after the ui5 Text
 * migration. Default locale copy, and the critical Card/Text tone when the
 * field has an error. Fixture schema only.
 */
export function NoItemsPlaceholderStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 420}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              default empty
            </Text>
            <NoItemsPlaceholder schemaType={PRIMITIVE_ARRAY_TYPE} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              required error
            </Text>
            <NoItemsPlaceholder schemaType={PRIMITIVE_ARRAY_TYPE} validation={REQUIRED_ERROR} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
