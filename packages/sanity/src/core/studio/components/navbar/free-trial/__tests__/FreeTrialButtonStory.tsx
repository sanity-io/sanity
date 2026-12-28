import {Card} from '@sanity/ui'
import {Flex, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {FreeTrialButtonSidebar, FreeTrialButtonTopbar} from '../FreeTrialButton'

const NOOP = () => undefined

/**
 * Chromatic sentinel for the free-trial navbar and sidebar buttons after the
 * ui5 Icon + Panda CSS stroke overlay: remaining-days ring (purple vs yellow
 * past 75% progress) and the finished state with no ring. Copy is locale
 * strings only — no countdown timers.
 */
export function FreeTrialButtonStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 420}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              topbar · early trial
            </Text>
            <Flex>
              <FreeTrialButtonTopbar daysLeft={10} toggleShowContent={NOOP} totalDays={14} />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              topbar · late trial
            </Text>
            <Flex>
              <FreeTrialButtonTopbar daysLeft={2} toggleShowContent={NOOP} totalDays={14} />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              topbar · finished
            </Text>
            <Flex>
              <FreeTrialButtonTopbar daysLeft={0} toggleShowContent={NOOP} totalDays={14} />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              sidebar · remaining
            </Text>
            <FreeTrialButtonSidebar daysLeft={5} toggleShowContent={NOOP} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              sidebar · finished
            </Text>
            <FreeTrialButtonSidebar daysLeft={0} toggleShowContent={NOOP} />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
