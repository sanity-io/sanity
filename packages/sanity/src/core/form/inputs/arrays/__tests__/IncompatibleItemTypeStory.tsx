import {Box, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {toneProps} from '../../../../../ui-components/tones/tones'
import {IncompatibleItemType} from '../ArrayOfObjectsInput/List/IncompatibleItemType'

/**
 * Chromatic sentinel for incompatible array-item chrome after the ui5 Box
 * migration. The closed prompt pairs a Box icon gutter with a growing
 * zero-basis Box holding ellipsis text — if the migrated Box loses its
 * min-width semantics the ellipsis silently turns into overflow, so one
 * state narrows the card until the prompt actually truncates. Values are
 * fixtures (popover stays closed; Menu/Popover animate).
 */
export function IncompatibleItemTypeStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box padding={4} maxWidth="420px" {...toneProps('default')}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              object value
            </Text>
            <IncompatibleItemType value={{_type: 'legacyBlock', title: 'Legacy block'}} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              string value
            </Text>
            <IncompatibleItemType value="legacy-string-item" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              long type name (ellipsis)
            </Text>
            <div style={{maxWidth: 240}}>
              <IncompatibleItemType
                value={{_type: 'legacyMarketingHeroBannerWithCallToActionBlock', title: 'Legacy'}}
              />
            </div>
          </VStack>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
