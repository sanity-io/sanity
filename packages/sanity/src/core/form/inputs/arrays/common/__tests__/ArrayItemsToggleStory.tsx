import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {ArrayItemsToggle} from '../ArrayItemsToggle'

const NOOP = () => {}

/**
 * Chromatic sentinel for the array “show all / show fewer” control after the
 * Panda CSS migration. The 1px rules on either side of the bleed button use
 * `--card-border-color`; collapsed vs expanded swaps the chevron and copy.
 * Fixture counts only.
 */
export function ArrayItemsToggleStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 480}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              collapsed
            </Text>
            <ArrayItemsToggle expanded={false} onToggle={NOOP} totalCount={12} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              expanded
            </Text>
            <ArrayItemsToggle expanded onToggle={NOOP} totalCount={12} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
