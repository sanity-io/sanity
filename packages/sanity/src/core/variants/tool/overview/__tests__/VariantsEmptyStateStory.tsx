import {Box, Flex, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Button} from '../../../../../ui-components/button/Button'
import {toneClassName} from '../../../../../ui-components/tones/tones'
import {variantsUsEnglishLocaleBundle} from '../../../i18n'
import {VariantsEmptyState} from '../VariantsEmptyState'

/**
 * Chromatic sentinel for the variants overview empty state after the ui5
 * Flex migration. Centered illustration, heading, muted copy, and the
 * optional create-button slot all depend on Flex gap/alignment — a spacing
 * drift TypeScript will not catch. Each state sits in a centered flex
 * parent, matching the TableEmptyState cell that mounts it in production.
 * Illustration is inline SVG (no network).
 */
export function VariantsEmptyStateStory() {
  return (
    <TestWrapper i18nBundles={[variantsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <Box className={toneClassName()} padding={4}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              docs link only
            </Text>
            <Flex justifyContent="center">
              <VariantsEmptyState />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              with create action
            </Text>
            <Flex justifyContent="center">
              <VariantsEmptyState createVariantButton={<Button text="Create variant" />} />
            </Flex>
          </VStack>
        </VStack>
      </Box>
    </TestWrapper>
  )
}
