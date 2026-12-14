import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Button} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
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
      <StudioCard padding={4}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              docs link only
            </Text>
            <HStack justify="center">
              <VariantsEmptyState />
            </HStack>
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              with create action
            </Text>
            <HStack justify="center">
              <VariantsEmptyState createVariantButton={<Button text="Create variant" />} />
            </HStack>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
