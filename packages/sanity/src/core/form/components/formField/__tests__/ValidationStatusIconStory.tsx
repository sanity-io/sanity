import {Box, Flex, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StatusIcon} from '../ValidationStatusIcon'

const STATUSES = ['error', 'warning', 'info'] as const

/**
 * Chromatic sentinel for form-field validation glyphs after the Panda CSS
 * token migration: critical / caution / primary badge icon colors on the
 * StatusIcon wrapper. Labels are fixtures; no tooltip is opened.
 */
export function ValidationStatusIconStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box maxWidth="280px" padding={4} tone="default">
        <VStack gap={4}>
          {STATUSES.map((status) => (
            <Flex alignItems="center" gap={3} key={status}>
              <StatusIcon status={status} size={0} />
              <Text size={1} as="div" trim={true}>
                {status}
              </Text>
            </Flex>
          ))}
        </VStack>
      </Box>
    </TestWrapper>
  )
}
