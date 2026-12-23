import {Card} from '@sanity/ui'
import {Text, VStack, Flex} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {variantsUsEnglishLocaleBundle} from '../../i18n'
import {ConditionMismatchIndicator} from '../ConditionMismatchIndicator'
import {ConditionsMigrationIndicator} from '../ConditionsMigrationIndicator'

/**
 * Chromatic sentinel for variant-table caution/critical ToneIcons after the
 * ui5 Icon migration. Play opens the mismatch tooltip (critical copy). Fixture
 * condition keys only — no store.
 */
export function VariantIndicatorsStory() {
  return (
    <TestWrapper i18nBundles={[variantsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 360, minHeight: 160}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              needs migration
            </Text>
            <Flex>
              <ConditionsMigrationIndicator />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              unknown condition
            </Text>
            <Flex>
              <ConditionMismatchIndicator
                mismatches={[{key: 'region', value: 'eu-west', type: 'unknown-key'}]}
              />
            </Flex>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
