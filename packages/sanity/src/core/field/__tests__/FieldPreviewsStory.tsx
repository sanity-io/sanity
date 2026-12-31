import {type StringSchemaType} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, Flex, VStack} from 'ui5'

import {type UserColor} from '../../user-color/types'
import {Checkbox, Switch} from '../types/boolean/preview/BooleanPreview'
import {DatetimePreview} from '../types/datetime/preview/DatetimePreview'
import {NumberPreview} from '../types/number/preview/NumberPreview'
import {SlugPreview} from '../types/slug/preview/SlugPreview'
import {StringPreview} from '../types/string/preview/StringPreview'

// Previews only render `value`; schemaType is unused at runtime for string/number/slug.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- story fixture, not a real schema
const UNUSED_SCHEMA_TYPE = {name: 'unknown'} as never

const DATE_SCHEMA = {name: 'date', jsonType: 'string'} as StringSchemaType

// Only `background` / `border` / `text` are painted; tints are unused at runtime.
const COLOR = {
  background: '#2276fc',
  border: '#1a5fd4',
  text: '#ffffff',
} as UserColor

/**
 * Chromatic sentinel for ui5 Box padding on review-changes field previews
 * (string / number / slug / date) and the boolean switch/checkbox SVGs.
 * Date-only values avoid timezone-dependent datetime formatting. Shared
 * with Storybook via a thin CSF wrapper.
 */
export function FieldPreviewsStory() {
  return (
    <Card padding={4} style={{maxWidth: 420}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            string
          </Text>
          <StringPreview schemaType={UNUSED_SCHEMA_TYPE} value="A short string value" />
          <StringPreview
            schemaType={UNUSED_SCHEMA_TYPE}
            value="A wrapped string that should break across lines because it is long enough to overflow the preview box padding."
          />
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            number
          </Text>
          <NumberPreview schemaType={UNUSED_SCHEMA_TYPE} value="1280" />
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            slug
          </Text>
          <SlugPreview
            schemaType={UNUSED_SCHEMA_TYPE}
            value={{_type: 'slug', current: 'article-title'}}
          />
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            date
          </Text>
          <DatetimePreview schemaType={DATE_SCHEMA} value="2024-06-15" />
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            boolean switch
          </Text>
          <Flex alignItems="center" gap={3}>
            <Switch checked={true} color={COLOR} />
            <Switch checked={false} color={COLOR} />
            <Switch checked={undefined} color={COLOR} />
          </Flex>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            boolean checkbox
          </Text>
          <Flex alignItems="center" gap={3}>
            <Checkbox checked={true} color={COLOR} />
            <Checkbox checked={false} color={COLOR} />
            <Checkbox checked={undefined} color={COLOR} />
          </Flex>
        </VStack>
      </VStack>
    </Card>
  )
}
