import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../core/astryx'
import {textStyles} from '../../textStyles'
import {TimelineError} from '../TimelineError'

const styles = stylex.create({
  card: {
    maxWidth: 420,
  },
})

/**
 * Chromatic sentinel for review-changes timeline error chrome after the
 * ui5 Flex migration. Critical icon + stacked title/body depend on Flex
 * gap against TextWithTone — a mix TypeScript will not catch. Copy comes
 * from the studio locale bundle (no live timeline).
 */
export function TimelineErrorStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.card}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text
              type="supporting"
              color="inherit"
              weight="medium"
              as="div"
              hasCapsize
              xstyle={textStyles.muted}
            >
              load changes
            </Text>
            <TimelineError />
          </VStack>
          <VStack gap={2}>
            <Text
              type="supporting"
              color="inherit"
              weight="medium"
              as="div"
              hasCapsize
              xstyle={textStyles.muted}
            >
              load version changes
            </Text>
            <TimelineError versionError />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
