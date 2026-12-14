import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {StudioCard} from '../../astryx'
import {NumberPreview} from '../types/number/preview/NumberPreview'
import {SlugPreview} from '../types/slug/preview/SlugPreview'
import {StringPreview} from '../types/string/preview/StringPreview'

// Previews only render `value`; schemaType is unused at runtime.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- story fixture, not a real schema
const UNUSED_SCHEMA_TYPE = {name: 'unknown'} as never

/**
 * Chromatic sentinel for ui5 Box padding on review-changes field previews
 * (string / number / slug). Shared with Storybook via a thin CSF wrapper.
 */
export function FieldPreviewsStory() {
  return (
    <StudioCard padding={4} style={{maxWidth: 420}}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            string
          </Text>
          <StringPreview schemaType={UNUSED_SCHEMA_TYPE} value="A short string value" />
          <StringPreview
            schemaType={UNUSED_SCHEMA_TYPE}
            value="A wrapped string that should break across lines because it is long enough to overflow the preview box padding."
          />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            number
          </Text>
          <NumberPreview schemaType={UNUSED_SCHEMA_TYPE} value="1280" />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label">
            slug
          </Text>
          <SlugPreview
            schemaType={UNUSED_SCHEMA_TYPE}
            value={{_type: 'slug', current: 'article-title'}}
          />
        </VStack>
      </VStack>
    </StudioCard>
  )
}
