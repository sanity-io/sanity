import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {textStyles} from '../../textStyles'
import {CommentsListStatus} from '../CommentsListStatus'

const styles = stylex.create({
  frame: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '160px',
  },
  root: {
    maxWidth: '360px',
  },
})

function StatusFrame({children}: {children: ReactNode}) {
  return (
    <StudioCard border radius={2} xstyle={styles.frame}>
      {children}
    </StudioCard>
  )
}

/**
 * Chromatic sentinel for Flex alignment and padding on comments empty
 * and error states (the Flex migration). Loading uses a spinner and is
 * omitted. Shared with the co-located Storybook CSF file.
 */
export function CommentsListStatusStory() {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.root}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              error
            </Text>
            <StatusFrame>
              <CommentsListStatus
                error={new Error('Failed to load comments')}
                hasNoComments
                loading={false}
                status="open"
              />
            </StatusFrame>
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              empty open
            </Text>
            <StatusFrame>
              <CommentsListStatus error={null} hasNoComments loading={false} status="open" />
            </StatusFrame>
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              empty resolved
            </Text>
            <StatusFrame>
              <CommentsListStatus error={null} hasNoComments loading={false} status="resolved" />
            </StatusFrame>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
