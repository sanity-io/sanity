import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {StatusIcon} from '../ValidationStatusIcon'

const STATUSES = ['error', 'warning', 'info'] as const

const styles = stylex.create({
  card: {maxWidth: '280px'},
})

/**
 * Chromatic sentinel for form-field validation glyphs: critical / caution / primary icon colors on
 * the StatusIcon. Labels are fixtures; no tooltip is opened.
 */
export function ValidationStatusIconStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.card}>
        <VStack gap={5}>
          {STATUSES.map((status) => (
            <HStack align="center" gap={3} key={status}>
              <StatusIcon status={status} size={0} />
              <Text type="supporting" color="primary" display="block" hasCapsize>
                {status}
              </Text>
            </HStack>
          ))}
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
